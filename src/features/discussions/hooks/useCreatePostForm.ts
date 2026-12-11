import { reportError } from '@/shared/lib/logger';
import { discussionApi } from '@/features/discussions/api/discussionApi';
import type { Audience, CurrentUser } from '@/types';
import {
  useState,
  type Dispatch,
  type FormEvent,
  type SetStateAction,
} from 'react';
import { isDiscussionTopic } from '../lib/discussionTopics';

interface UseCreatePostFormOptions {
  currentUser: CurrentUser;
  loadPublishedPosts: () => Promise<void>;
  onAudienceReset: () => void;
  onPostCreated: () => void;
  setActionSuccessNotice: Dispatch<SetStateAction<string | null>>;
}

export function useCreatePostForm({
  loadPublishedPosts,
  onAudienceReset,
  onPostCreated,
  setActionSuccessNotice,
}: UseCreatePostFormOptions) {
  const [showNewPostModal, setShowNewPostModal] = useState(false);
  const [npTitle, setNpTitle] = useState('');
  const [npTopic, setNpTopic] = useState('');
  const [npContent, setNpContent] = useState('');
  const [npGroupId, setNpGroupId] = useState('');
  const [npAudience, setNpAudience] = useState<Audience | ''>('');
  const [isSubmittingPost, setIsSubmittingPost] = useState(false);

  const handleCreatePost = async (event: FormEvent) => {
    event.preventDefault();
    if (
      !npTitle.trim() ||
      !isDiscussionTopic(npTopic) ||
      npContent.trim().length < 5 ||
      !npGroupId ||
      !npAudience ||
      isSubmittingPost
    )
      return;
    setIsSubmittingPost(true);
    try {
      await discussionApi.createPost({
        title: npTitle.trim(),
        topic: npTopic,
        content: npContent.trim(),
        targetCohortId: npGroupId,
        condition: npAudience,
      });
      setShowNewPostModal(false);
      setNpTitle('');
      setNpTopic('');
      setNpContent('');
      setNpGroupId('');
      setNpAudience('');
      onAudienceReset();
      await loadPublishedPosts();
      onPostCreated();
      setActionSuccessNotice('Post published.');
      setTimeout(() => setActionSuccessNotice(null), 3500);
    } catch (error) {
      reportError('Failed to create post:', error);
      setActionSuccessNotice('Could not publish post. Please try again.');
      setTimeout(() => setActionSuccessNotice(null), 4000);
    } finally {
      setIsSubmittingPost(false);
    }
  };

  return {
    showNewPostModal,
    setShowNewPostModal,
    npTitle,
    setNpTitle,
    npTopic,
    setNpTopic,
    npContent,
    setNpContent,
    npGroupId,
    setNpGroupId,
    npAudience,
    setNpAudience,
    isSubmittingPost,
    handleCreatePost,
  };
}
