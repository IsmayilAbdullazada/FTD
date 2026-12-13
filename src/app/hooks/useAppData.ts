import { reportError } from '@/shared/lib/logger';
import { ApiError } from '@/shared/api/httpClient';
import { useRef, useState } from 'react';
import { communityApi } from '@/features/community/api/communityApi';
import { moderationApi } from '@/features/moderation/api/moderationApi';
import { notificationApi } from '@/features/notifications/api/notificationApi';
import {
  CommunityGroup,
  CurrentUser,
  DirectMessage,
  PersonaOption,
  QueueItem,
} from '@/types';

export function useAppData() {
  const [bootstrapError, setBootstrapError] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const [allPersonas, setAllPersonas] = useState<PersonaOption[]>([]);
  const [cohorts, setCohorts] = useState<CommunityGroup[]>([]);
  const [pendingTriageCount, setPendingTriageCount] = useState(0);
  const [pendingQueue, setPendingQueue] = useState<QueueItem[]>([]);
  const [notifications, setNotifications] = useState<DirectMessage[]>([]);

  // prevent outdated requests from updating application data
  // after logout or account switching.
  const sessionVersion = useRef(0);
  const notificationRequestVersion = useRef(0);
  const queueRequestVersion = useRef(0);
  const cohortRequestVersion = useRef(0);
  const bootstrapInProgress = useRef(false);

  async function loadUserAndData(
    asUserId?: string,
    onUserLoaded?: (user: CurrentUser) => void,
  ): Promise<void> {
    const version = ++sessionVersion.current;
    bootstrapInProgress.current = true;
    setBootstrapError(null);
    try {
      const userResult = await communityApi.getCurrentUser(asUserId);

      if (version !== sessionVersion.current) {
        return;
      }

      setCurrentUser(userResult.user);
      setAllPersonas(userResult.allPersonas);
      onUserLoaded?.(userResult.user);

      const [cohortResult, queueResult, notificationResult] = await Promise.all(
        [
          communityApi.getCohorts(),
          userResult.user.role !== 'CARE_PARTNER'
            ? moderationApi.getModerationQueue()
            : Promise.resolve({ totalPending: 0, items: [] }),
          notificationApi.getNotifications(),
        ],
      );

      if (version !== sessionVersion.current) {
        return;
      }

      setCohorts(cohortResult);
      setPendingTriageCount(queueResult.totalPending);
      setPendingQueue(queueResult.items);
      setNotifications(notificationResult.messages || []);
    } catch (error) {
      if (version !== sessionVersion.current) {
        return;
      }
      if (!(error instanceof ApiError && error.status === 401)) {
        setBootstrapError(
          error instanceof Error
            ? error.message
            : 'Could not load application data. Please try again.',
        );
        reportError('Failed to bootstrap app data:', error);
      }
    } finally {
      if (version === sessionVersion.current) {
        bootstrapInProgress.current = false;
      }
    }
  }

  async function refreshNotifications(user: CurrentUser | null): Promise<void> {
    if (!user || bootstrapInProgress.current) return;

    const session = sessionVersion.current;
    const version = ++notificationRequestVersion.current;

    try {
      const result = await notificationApi.getNotifications();

      if (
        session !== sessionVersion.current ||
        version !== notificationRequestVersion.current
      ) {
        return;
      }

      setNotifications(result.messages || []);
    } catch (error) {
      reportError('Failed to refresh notifications:', error);
    }
  }

  async function refreshModerationQueue(
    user: CurrentUser | null,
  ): Promise<void> {
    if (!user || bootstrapInProgress.current) return;

    if (user.role === 'CARE_PARTNER') {
      setPendingTriageCount(0);
      setPendingQueue([]);
      return;
    }

    const session = sessionVersion.current;
    const version = ++queueRequestVersion.current;

    try {
      const result = await moderationApi.getModerationQueue();

      if (
        session !== sessionVersion.current ||
        version !== queueRequestVersion.current
      ) {
        return;
      }

      setPendingTriageCount(result.totalPending || 0);
      setPendingQueue(result.items || []);
    } catch (error) {
      reportError('Failed to refresh moderation queue:', error);
    }
  }

  async function refreshQueueAndNotifications(
    user: CurrentUser | null,
  ): Promise<void> {
    if (!user) return;

    await Promise.all([
      refreshModerationQueue(user),
      refreshNotifications(user),
    ]);
  }

  async function reloadCohorts(user: CurrentUser | null): Promise<void> {
    if (!user || bootstrapInProgress.current) return;

    const session = sessionVersion.current;
    const version = ++cohortRequestVersion.current;

    const result = await communityApi.getCohorts();

    if (
      session !== sessionVersion.current ||
      version !== cohortRequestVersion.current
    ) {
      return;
    }

    setCohorts(result);
  }

  function clearUserData(): void {
    sessionVersion.current++;
    bootstrapInProgress.current = false;

    setCurrentUser(null);
    setAllPersonas([]);
    setCohorts([]);
    setPendingTriageCount(0);
    setPendingQueue([]);
    setNotifications([]);
    setBootstrapError(null);
  }

  return {
    values: {
      bootstrapError,
      currentUser,
      allPersonas,
      cohorts,
      pendingTriageCount,
      pendingQueue,
      notifications,
    },
    actions: {
      loadUserAndData,
      refreshQueueAndNotifications,
      refreshNotifications,
      refreshModerationQueue,
      reloadCohorts,
      clearUserData,
      setCurrentUser,
    },
  };
}
