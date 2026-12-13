import { useEffectEvent } from 'react';
import { useRef } from 'react';
import { reportError } from '@/shared/lib/logger';
import { discussionApi } from '@/features/discussions/api/discussionApi';
import {
  filterDiscussions,
  replacePost,
  updatePostReplyPolicy,
  type DiscussionPolicyFilter,
} from '@/features/discussions/lib/discussionManagement';
import type { Condition, CurrentUser, Post } from '@/types';
import { useEffect, useState, type Dispatch, type SetStateAction } from 'react';
import { useAutoRefresh } from '@/shared/hooks/useAutoRefresh';
import { REFRESH_INTERVALS } from '@/shared/config/refreshIntervals';

export type DiscussionDateFilter = 'all' | 'day' | 'week' | 'month';
export type DiscussionSortOrder = 'newest' | 'oldest';

interface UseDiscussionManagementOptions {
  currentUser: CurrentUser;
  audienceFilter: 'all' | Condition;
  onQueueUpdated: () => void;
  setActionSuccessNotice: Dispatch<SetStateAction<string | null>>;
  autoRefreshEnabled?: boolean;
}

export const useDiscussionManagement = ({
  audienceFilter,
  onQueueUpdated,
  setActionSuccessNotice,
  autoRefreshEnabled = false,
}: UseDiscussionManagementOptions) => {
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [publishedPosts, setPublishedPosts] = useState<Post[]>([]);
  const [loadingPosts, setLoadingPosts] = useState(false);
  const [searchPostsQuery, setSearchPostsQuery] = useState('');
  const [postsPolicyFilter, setPostsPolicyFilter] =
    useState<DiscussionPolicyFilter>('all');
  const [dateFilter, setDateFilter] = useState<DiscussionDateFilter>('all');
  const [sortOrder, setSortOrder] = useState<DiscussionSortOrder>('newest');
  const [postToClose, setPostToClose] = useState<Post | null>(null);
  const [isTogglingClose, setIsTogglingClose] = useState(false);

  const requestVersion = useRef(0);
  const postsRequestInProgress = useRef(false);
  const postMutationInProgress = useRef(false);
  const postMutationVersion = useRef(0);

  const loadPublishedPosts = async (background = false) => {
    if (
      background &&
      (postsRequestInProgress.current || postMutationInProgress.current)
    ) {
      return;
    }

    const version = ++requestVersion.current;
    const mutationVersion = postMutationVersion.current;

    postsRequestInProgress.current = true;

    if (!background) {
      setLoadingPosts(true);
    }
    try {
      const response = await discussionApi.getPosts({
        page,
        pageSize: 10,
        search: searchPostsQuery,
        policy: postsPolicyFilter,
        condition: audienceFilter === 'all' ? undefined : audienceFilter,
        dateFilter,
        sortOrder,
      });
      if (
        version !== requestVersion.current ||
        mutationVersion !== postMutationVersion.current ||
        postMutationInProgress.current
      ) {
        return;
      }
      setPublishedPosts(response.posts || []);
      setTotal(response.total);
      if (page > 1 && response.posts.length === 0) setPage(page - 1);
    } catch (error) {
      reportError('Failed to load published posts:', error);
    } finally {
      if (version === requestVersion.current) {
        postsRequestInProgress.current = false;
        setLoadingPosts(false);
      }
    }
  };

  const handleTogglePostRepliesMode = async (post: Post) => {
    if (postMutationInProgress.current) return;

    postMutationInProgress.current = true;
    postMutationVersion.current++;

    const newAllowUnmoderated = !post.allowUnmoderatedReplies;

    setPublishedPosts((previous) =>
      updatePostReplyPolicy(previous, post.id, newAllowUnmoderated),
    );

    try {
      await discussionApi.togglePostUnmoderatedReplies(
        post.id,
        newAllowUnmoderated,
      );
      setActionSuccessNotice(
        newAllowUnmoderated
          ? `Replies for "${post.title.slice(0, 32)}..." are now unmoderated (open to all).`
          : `Replies for "${post.title.slice(0, 32)}..." now require clinical moderation.`,
      );
      setTimeout(() => setActionSuccessNotice(null), 4000);
      onQueueUpdated();
    } catch (error) {
      reportError('Failed to update reply moderation policy:', error);
      setPublishedPosts((previous) =>
        updatePostReplyPolicy(previous, post.id, !newAllowUnmoderated),
      );
      setActionSuccessNotice('Failed to update reply moderation policy.');
      setTimeout(() => setActionSuccessNotice(null), 4000);
    } finally {
      postMutationInProgress.current = false;
      postMutationVersion.current++;
    }
  };

  const handleTogglePostClose = async (post: Post) => {
    if (postMutationInProgress.current) return;

    postMutationInProgress.current = true;
    postMutationVersion.current++;

    setIsTogglingClose(true);
    const targetClosed = !post.isClosed;
    try {
      const response = await discussionApi.closePost(post.id, targetClosed);
      setPublishedPosts((previous) => replacePost(previous, response.post));
      setActionSuccessNotice(
        targetClosed
          ? `Discussion "${post.title.slice(0, 32)}..." closed. New replies are now disabled.`
          : `Discussion "${post.title.slice(0, 32)}..." reopened. Care partners can reply again.`,
      );
      setTimeout(() => setActionSuccessNotice(null), 4000);
      onQueueUpdated();
      setPostToClose(null);
    } catch (error) {
      reportError('Failed to toggle post closed state:', error);
      setActionSuccessNotice('Failed to update discussion status.');
      setTimeout(() => setActionSuccessNotice(null), 4000);
    } finally {
      postMutationInProgress.current = false;
      postMutationVersion.current++;
      setIsTogglingClose(false);
    }
  };

  useEffect(() => {
    setPage(1);
  }, [
    audienceFilter,
    searchPostsQuery,
    postsPolicyFilter,
    dateFilter,
    sortOrder,
  ]);
  const loadPostsEffect = useEffectEvent(() => loadPublishedPosts());
  useEffect(() => {
    loadPostsEffect();
  }, [
    page,
    audienceFilter,
    searchPostsQuery,
    postsPolicyFilter,
    dateFilter,
    sortOrder,
  ]);

  const filteredDiscussions = filterDiscussions(
    publishedPosts,
    postsPolicyFilter,
    searchPostsQuery,
  );

  // refresh published discussions while the discussion tab is active
  useAutoRefresh({
    onRefresh: () => loadPublishedPosts(true),
    intervalMs: REFRESH_INTERVALS.DISCUSSIONS,
    enabled: autoRefreshEnabled && !postToClose && !isTogglingClose,
  });

  return {
    discussionPage: {
      items: publishedPosts,
      page,
      pageCount: Math.max(1, Math.ceil(total / 10)),
      start: (page - 1) * 10,
      total,
      pageSize: 10,
      setPage,
    },
    publishedPosts,
    filteredDiscussions,
    loadingPosts,
    searchPostsQuery,
    setSearchPostsQuery,
    postsPolicyFilter,
    setPostsPolicyFilter,
    dateFilter,
    setDateFilter,
    sortOrder,
    setSortOrder,
    postToClose,
    setPostToClose,
    isTogglingClose,
    loadPublishedPosts,
    handleTogglePostRepliesMode,
    handleTogglePostClose,
  };
};
