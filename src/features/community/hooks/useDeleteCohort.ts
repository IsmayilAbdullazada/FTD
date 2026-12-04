import { useState } from 'react';
import type { CommunityGroup } from '@/types';
import { communityApi } from '../api/communityApi';

interface UseDeleteCohortOptions {
  onCohortDeleted?: () => void | Promise<void>;
  setActionSuccessNotice: (message: string | null) => void;
}

export function useDeleteCohort({
  onCohortDeleted,
  setActionSuccessNotice,
}: UseDeleteCohortOptions) {
  const [groupToDelete, setGroupToDelete] =
    useState<CommunityGroup | null>(null);

  const [isDeletingGroup, setIsDeletingGroup] = useState(false);
  const [deleteGroupError, setDeleteGroupError] = useState('');

  // Open the confirmation dialog.
  function openDeleteGroup(group: CommunityGroup) {
    setDeleteGroupError('');
    setGroupToDelete(group);
  }

  // Close the confirmation dialog.
  function cancelDeleteGroup() {
    if (isDeletingGroup) return;

    setGroupToDelete(null);
    setDeleteGroupError('');
  }

  // Permanently delete the selected group.
  async function handleDeleteGroup() {
    if (!groupToDelete || isDeletingGroup) return;

    setIsDeletingGroup(true);
    setDeleteGroupError('');

    try {
      await communityApi.deleteCohort(groupToDelete.id);
    } catch (error) {
      setDeleteGroupError(
        error instanceof Error
          ? error.message
          : 'Unable to delete group. Please try again.',
      );
      setIsDeletingGroup(false);
      return;
    }

    setActionSuccessNotice(
      `${groupToDelete.name} was successfully deleted.`,
    );

    setGroupToDelete(null);

    try {
      await onCohortDeleted?.();
    } catch {
      setActionSuccessNotice(
        'Group deleted successfully. Refresh the page to update the group list.',
      );
    } finally {
      setIsDeletingGroup(false);
    }
  }

  return {
    groupToDelete,
    isDeletingGroup,
    deleteGroupError,
    openDeleteGroup,
    cancelDeleteGroup,
    handleDeleteGroup,
  };
}