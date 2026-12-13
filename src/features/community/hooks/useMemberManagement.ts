import { reportError } from '@/shared/lib/logger';
import { useRef, useState, type Dispatch, type SetStateAction } from 'react';
import { communityApi } from '@/features/community/api/communityApi';
import {
  filterMembers,
  moveMemberToGroup,
} from '@/features/community/lib/memberFilters';
import type { Condition, GroupMember } from '@/types';
import { useAutoRefresh } from '@/shared/hooks/useAutoRefresh';
import { REFRESH_INTERVALS } from '@/shared/config/refreshIntervals';

interface UseMemberManagementOptions {
  audienceFilter: 'all' | Condition;
  setActionSuccessNotice: Dispatch<SetStateAction<string | null>>;
  onReassigned?: () => void;
  autoRefreshEnabled?: boolean;
}

export const useMemberManagement = ({
  audienceFilter,
  setActionSuccessNotice,
  onReassigned,
  autoRefreshEnabled = false,
}: UseMemberManagementOptions) => {
  const [members, setMembers] = useState<GroupMember[]>([]);
  const [selectedCohortFilter, setSelectedCohortFilter] = useState('all');
  const [searchMemberQuery, setSearchMemberQuery] = useState('');
  const [loadingMembers, setLoadingMembers] = useState(false);
  const [reassigningUser, setReassigningUser] = useState<GroupMember | null>(
    null,
  );
  const [targetNewGroupId, setTargetNewGroupId] = useState('');
  const requestVersion = useRef(0);
  const membersRequestInProgress = useRef(false);
  const memberMutationInProgress = useRef(false);
  const memberMutationVersion = useRef(0);

  const loadMembers = async (groupId?: string, background = false) => {
    if (
      background &&
      (membersRequestInProgress.current || memberMutationInProgress.current)
    ) {
      return;
    }

    const version = ++requestVersion.current;
    const mutationVersion = memberMutationVersion.current;

    membersRequestInProgress.current = true;

    if (!background) {
      setLoadingMembers(true);
    }
    try {
      const normalizedGroupId =
        groupId && groupId !== 'all' ? groupId : undefined;
      const response = await communityApi.getGroupMembers(normalizedGroupId);
      if (
        version !== requestVersion.current ||
        mutationVersion !== memberMutationVersion.current ||
        (background && memberMutationInProgress.current)
      ) {
        return;
      }
      const filtered =
        audienceFilter === 'all'
          ? response
          : response.filter((member) => member.condition === audienceFilter);
      setMembers(filtered);
    } catch (error) {
      if (version !== requestVersion.current) {
        return;
      }
      reportError('Request failed', error);
      if (!background) {
        setActionSuccessNotice('Failed to load members. Please try again.');
        setTimeout(() => setActionSuccessNotice(null), 4000);
      }
    } finally {
      if (version === requestVersion.current) {
        membersRequestInProgress.current = false;
        setLoadingMembers(false);
      }
    }
  };

  const handleConfirmReassign = async () => {
    if (
      !reassigningUser ||
      !targetNewGroupId ||
      memberMutationInProgress.current
    ) {
      return;
    }

    memberMutationInProgress.current = true;
    memberMutationVersion.current++;
    try {
      await communityApi.updateMemberGroup(
        reassigningUser.userId,
        targetNewGroupId,
      );
      setMembers((previous) =>
        moveMemberToGroup(previous, reassigningUser.userId, targetNewGroupId),
      );
      setReassigningUser(null);
      setTargetNewGroupId('');
      setActionSuccessNotice('Member moved to new group.');
      setTimeout(() => setActionSuccessNotice(null), 3000);
      await loadMembers();
      onReassigned?.();
    } catch (error) {
      reportError('Request failed', error);
      setActionSuccessNotice(
        'Failed to update member group. Please try again.',
      );
      setTimeout(() => setActionSuccessNotice(null), 4000);
    } finally {
      memberMutationInProgress.current = false;
      memberMutationVersion.current++;
    }
  };

  // refresh members without interrupting group reassignment
  useAutoRefresh({
    onRefresh: () => loadMembers(undefined, true),
    intervalMs: REFRESH_INTERVALS.MEMBERS,
    enabled: autoRefreshEnabled && !reassigningUser,
  });

  const filteredMembers = filterMembers(members, {
    searchQuery: searchMemberQuery,
    cohortId: selectedCohortFilter,
    audienceFilter,
  });

  return {
    members,
    filteredMembers,
    selectedCohortFilter,
    setSelectedCohortFilter,
    searchMemberQuery,
    setSearchMemberQuery,
    loadingMembers,
    reassigningUser,
    setReassigningUser,
    targetNewGroupId,
    setTargetNewGroupId,
    loadMembers,
    handleConfirmReassign,
  };
};
