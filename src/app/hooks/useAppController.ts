import { useEffectEvent, useRef } from 'react';
import { useEffect } from 'react';
import { authApi } from '@/features/auth/api/authApi';
import type { ClinicianDashboardTab } from '@/features/clinician-workspace/types';
import { CurrentUser } from '@/types';
import {
  DiscussionDraft,
  permittedTab,
  pushSignedOutLocation,
  pushTabLocation,
  readAppLocation,
  replaceAuthenticatedLocation,
} from '@/app/lib/appLocation';
import { useAppData } from './useAppData';
import { useAppViewState } from './useAppViewState';
import { useAutoRefresh } from '@/shared/hooks/useAutoRefresh';
import { REFRESH_INTERVALS } from '@/shared/config/refreshIntervals';

function defaultTabFor(user: CurrentUser): string {
  return user.role === 'CLINICIAN_MODERATOR' || user.role === 'SYSTEM_ADMIN'
    ? 'moderation'
    : 'feed';
}

export function useAppController() {
  const data = useAppData();
  const view = useAppViewState();
  const { currentUser, allPersonas } = data.values;

  // refresh notifications throughout the authenticated application
  useAutoRefresh({
    onRefresh: () => data.actions.refreshNotifications(currentUser),
    intervalMs: REFRESH_INTERVALS.NOTIFICATIONS,
    enabled: Boolean(currentUser),
  });

  // refresh the moderation badge and pending submissions.
  useAutoRefresh({
    onRefresh: () => data.actions.refreshModerationQueue(currentUser),
    intervalMs: REFRESH_INTERVALS.MODERATION,
    enabled: Boolean(currentUser) && currentUser?.role !== 'CARE_PARTNER',
  });

  // refresh available community groups.
  useAutoRefresh({
    onRefresh: () => data.actions.reloadCohorts(currentUser),
    intervalMs: REFRESH_INTERVALS.COHORTS,
    enabled: Boolean(currentUser),
  });

  const {
    setActiveTab,
    setClinicianTab,
    setFeedNotice,
    setSessionNotice,
    setFeedResetKey,
    setTargetDiscussionId,
    setFeedSection,
    setIsAssistantOpen,
    setAssistantPrefill,
    setIsInviteOpen,
    setIsAuditOpen,
    setIsNotificationsOpen,
    setInspectedResourceId,
    setComposerInitialTitle,
    setComposerInitialContent,
    setAuthMode,
    setAuthInviteToken,
    setIsAuthOpen,
  } = view.setters;

  function clearComposer(): void {
    setComposerInitialTitle('');
    setComposerInitialContent('');
  }

  function applyInitialLocation(user: CurrentUser): void {
    if (
      new URLSearchParams(window.location.search).get('notifications') ===
      'open'
    )
      setIsNotificationsOpen(true);
    const { tab, postId, resourceId, inviteToken, discussionDraft } =
      readAppLocation();
    setInspectedResourceId(resourceId);

    if (inviteToken) {
      setAuthInviteToken(inviteToken);
      setAuthMode('register');
      setIsAuthOpen(true);
    } else if (tab === 'login') {
      setAuthMode('login');
      setIsAuthOpen(true);
    } else if (tab === 'forgot-password' || tab === 'reset-password') {
      setAuthMode('forgot-password');
      setIsAuthOpen(true);
    } else if (resourceId) {
      setActiveTab('knowledge');
    } else if (postId) {
      setTargetDiscussionId(postId);
      setActiveTab('feed');
    } else if (tab) {
      if (tab === 'compose' && discussionDraft) {
        setComposerInitialTitle(discussionDraft.title || '');
        setComposerInitialContent(discussionDraft.content || '');
      }
      setActiveTab(permittedTab(tab, user.role, user.adminConsoleEnabled));
    } else {
      setActiveTab(defaultTabFor(user));
    }
  }

  function syncNavigationFromLocation(): void {
    if (
      new URLSearchParams(window.location.search).get('notifications') ===
      'open'
    )
      setIsNotificationsOpen(true);
    const location = readAppLocation('feed');
    const tab = permittedTab(
      location.tab || 'feed',
      currentUser?.role || 'CARE_PARTNER',
      currentUser?.adminConsoleEnabled,
    );
    setInspectedResourceId(location.resourceId);
    const { postId, inviteToken, discussionDraft } = location;

    if (inviteToken) {
      setAuthInviteToken(inviteToken);
      setAuthMode('register');
      setIsAuthOpen(true);
    } else if (tab === 'login') {
      setAuthMode('login');
      setIsAuthOpen(true);
    } else if (tab === 'forgot-password' || tab === 'reset-password') {
      setAuthMode('forgot-password');
      setIsAuthOpen(true);
    } else {
      setIsAuthOpen(false);
      if (tab === 'compose') {
        setComposerInitialTitle(discussionDraft?.title || '');
        setComposerInitialContent(discussionDraft?.content || '');
      }
      setActiveTab(tab);
      setTargetDiscussionId(postId);
    }
  }

  function signOut(notice?: string): void {
    void authApi.logout();
    clearComposer();
    data.actions.clearUserData();
    setSessionNotice(notice || null);
    setAuthMode('login');
    setIsAuthOpen(true);
    pushSignedOutLocation();
  }

  const onNavigation = useEffectEvent(syncNavigationFromLocation);
  const bootstrapRequest = useRef<Promise<void> | null>(null);
  const onBootstrap = useEffectEvent(() => {
    bootstrapRequest.current ??= data.actions.loadUserAndData(
      undefined,
      applyInitialLocation,
    );
    return bootstrapRequest.current;
  });
  const onSessionExpired = useEffectEvent(signOut);
  useEffect(() => {
    onNavigation();
    void onBootstrap();

    const handleSessionExpired = (event: Event) => {
      const reason =
        (event as CustomEvent<{ reason?: string }>).detail?.reason ||
        'Your session expired. Please sign in again.';
      onSessionExpired(reason);
    };

    window.addEventListener('popstate', onNavigation);
    window.addEventListener('jh:session-expired', handleSessionExpired);
    return () => {
      window.removeEventListener('popstate', onNavigation);
      window.removeEventListener('jh:session-expired', handleSessionExpired);
    };
  }, []);

  async function loginSucceeded(user: CurrentUser): Promise<void> {
    const location = readAppLocation();
    const nextTab = location.postId
      ? 'feed'
      : location.resourceId
        ? 'knowledge'
        : defaultTabFor(user);
    setTargetDiscussionId(location.postId);
    setInspectedResourceId(location.resourceId);
    replaceAuthenticatedLocation(nextTab);
    setSessionNotice(null);
    setAuthInviteToken(undefined);
    setIsAuthOpen(false);
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    data.actions.setCurrentUser(user);
    setActiveTab(nextTab);
    await data.actions.loadUserAndData(user.id);
  }

  function switchPersona(userId: string): void {
    clearComposer();
    void data.actions.loadUserAndData(userId);
    setFeedResetKey((previous) => previous + 1);
    setTargetDiscussionId(null);
    const persona = allPersonas.find((candidate) => candidate.id === userId);
    const nextTab =
      persona?.role === 'CLINICIAN_MODERATOR' ||
      persona?.role === 'SYSTEM_ADMIN'
        ? 'moderation'
        : 'feed';
    setActiveTab(nextTab);
    pushTabLocation(nextTab);
  }

  function selectTab(tab: string): void {
    if (tab === 'feed') setFeedResetKey((previous) => previous + 1);
    const nextTab = permittedTab(
      tab,
      currentUser?.role || 'CARE_PARTNER',
      currentUser?.adminConsoleEnabled,
    );
    setActiveTab(nextTab);
    setInspectedResourceId(null);
    setTargetDiscussionId(null);
    pushTabLocation(nextTab);
  }

  function openDiscussion(postId: string): void {
    setTargetDiscussionId(postId);
    setActiveTab('feed');
    pushTabLocation('feed', postId);
  }

  function openResource(resourceId: string): void {
    setInspectedResourceId(resourceId);
    setActiveTab('knowledge');
    pushTabLocation('knowledge', null, undefined, resourceId);
  }

  function openMyPosts(): void {
    setActiveTab('feed');
    setFeedSection('my-posts');
    setTargetDiscussionId(null);
    pushTabLocation('feed');
  }

  function createDiscussion(draft: DiscussionDraft): void {
    setComposerInitialTitle(draft.title);
    setComposerInitialContent(draft.content);
    setActiveTab('compose');
    setIsAssistantOpen(false);
    pushTabLocation('compose', null, draft);
  }

  return {
    state: { ...data.values, ...view.values },
    actions: {
      retryBootstrap: () =>
        data.actions.loadUserAndData(undefined, applyInitialLocation),
      loginSucceeded,
      signOut,
      switchPersona,
      queueUpdated: () =>
        data.actions.refreshQueueAndNotifications(currentUser),
      selectTab,
      openDiscussion,
      openDiscussionFromComposer: (postId: string) => {
        clearComposer();
        openDiscussion(postId);
      },
      openResource,
      openMyPosts,
      openComposer: () => {
        clearComposer();
        selectTab('compose');
      },
      postSubmitted: () => {
        clearComposer();
        const isStaffUser =
          currentUser?.role === 'CLINICIAN_MODERATOR' ||
          currentUser?.role === 'SYSTEM_ADMIN';
        setFeedNotice(
          isStaffUser
            ? 'Your discussion has been published to the community.'
            : 'Your post has been submitted and is currently under review.',
        );
        setFeedSection(isStaffUser ? 'all' : 'my-posts');
        selectTab('feed');
        void data.actions.refreshQueueAndNotifications(currentUser);
      },
      cancelComposer: () => {
        clearComposer();
        selectTab('feed');
      },
      cohortCreated: () => data.actions.reloadCohorts(currentUser),
      createDiscussion,
      closeAuth: () => setIsAuthOpen(false),
      openNotifications: () => {
        setIsNotificationsOpen(true);
        void data.actions.refreshNotifications(currentUser);
        if (currentUser && currentUser.role !== 'CARE_PARTNER') {
          void data.actions.refreshModerationQueue(currentUser);
        }
      },
      closeNotifications: () => {
        setIsNotificationsOpen(false);
        const url = new URL(window.location.href);
        url.searchParams.delete('notifications');
        window.history.replaceState(window.history.state, '', url.toString());
      },
      clearTargetDiscussion: () => setTargetDiscussionId(null),
      dismissFeedNotice: () => setFeedNotice(null),
      changeFeedSection: setFeedSection,
      openAssistant: (query: string) => {
        setAssistantPrefill({ query });
        setIsAssistantOpen(true);
      },
      openAudit: () => setIsAuditOpen(true),
      closeAudit: () => setIsAuditOpen(false),
      openInvite: () => setIsInviteOpen(true),
      closeInvite: () => setIsInviteOpen(false),
      clearInspectedResource: () => {
        setInspectedResourceId(null);
        const url = new URL(window.location.href);
        url.searchParams.delete('resource');
        window.history.replaceState(window.history.state, '', url);
      },
      toggleAssistant: () => setIsAssistantOpen((open) => !open),
      closeAssistant: () => setIsAssistantOpen(false),
      refreshNotifications: () => {
        data.actions.refreshNotifications(currentUser);
      },
      setClinicianTab,
      navigateToConsole: (tab?: ClinicianDashboardTab) => {
        if (tab) setClinicianTab(tab);
        setTargetDiscussionId(null);
        setActiveTab('moderation');
        pushTabLocation('moderation');
      },
      navigateToFeed: () => {
        setTargetDiscussionId(null);
        setActiveTab('feed');
        pushTabLocation('feed');
      },
      sessionTimedOut: () =>
        signOut(
          'Your session timed out due to inactivity to protect patient and care partner privacy. Please sign in again.',
        ),
    },
  };
}
