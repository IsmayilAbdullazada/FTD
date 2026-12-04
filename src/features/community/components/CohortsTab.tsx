import { ArrowRight, MapPin, Plus, Trash2 } from 'lucide-react';
import { Pagination } from '@/shared/components/Pagination';
import {
  getFullGroupName,
  getProperGroupName,
  type CommunityGroup,
  type GroupMember,
} from '@/types';

interface PaginationModel<T> {
  items: T[];
  page: number;
  pageCount: number;
  start: number;
  total: number;
  pageSize: number;
  setPage: (page: number) => void;
}

interface CohortsTabProps {
  cohorts: CommunityGroup[];
  members: GroupMember[];
  pagination: PaginationModel<CommunityGroup>;
  onCreateGroup: () => void;
  onSelectCohort: (cohortId: string) => void;
  onDeleteGroup: (cohort: CommunityGroup) => void;
}

export function CohortsTab({
  cohorts,
  members,
  pagination,
  onCreateGroup,
  onSelectCohort,
  onDeleteGroup,
}: CohortsTabProps) {
  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 transition-colors">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Community Groups
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Regional and clinic-wide support cohorts. View enrolled members
            and manage community groups.
          </p>
        </div>

        <button
          onClick={onCreateGroup}
          className="px-4 py-2 bg-[#002D72] hover:bg-blue-900 dark:bg-blue-600 dark:hover:bg-blue-500 text-white rounded-lg text-sm font-semibold flex items-center gap-1.5 transition cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>New Group</span>
        </button>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between text-sm text-slate-600 dark:text-slate-400 px-1">
          <span className="font-semibold text-slate-700 dark:text-slate-300">
            All Groups ({cohorts.length})
          </span>
          <span className="text-xs sm:text-sm text-slate-400 dark:text-slate-500">
            Manage groups and memberships
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {pagination.items.map((cohort) => {
            const assignedCount = members.filter(
              (member) => member.primaryGroupId === cohort.id,
            ).length;
            return (
              <div
                key={cohort.id}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 space-y-3.5 flex flex-col justify-between cursor-pointer group hover:border-[#002D72] dark:hover:border-blue-500 hover:shadow-xs transition-all text-left"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-serif font-semibold text-slate-900 dark:text-white text-base group-hover:text-[#002D72] dark:group-hover:text-blue-400 transition">
                      {getProperGroupName(cohort)}
                    </span>
                    <span className="shrink-0 text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-400">
                      {assignedCount}{' '}
                      {assignedCount === 1 ? 'member' : 'members'}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
                    <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                    <span className="font-medium text-slate-700 dark:text-slate-300">
                      {getFullGroupName(cohort)}
                    </span>
                  </div>

                  <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed font-sans">
                    {cohort.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between flex-wrap gap-2 text-sm">
                  {!cohort.isGeneralBoard && (
                    <button
                      type="button"
                      onClick={() => onDeleteGroup(cohort)}
                      aria-label={`Delete ${getProperGroupName(cohort)}`}
                      className="inline-flex items-center gap-1.5 px-2 py-1.5 rounded-lg font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Delete</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onSelectCohort(cohort.id)}
                    className="ml-auto inline-flex items-center gap-1 px-2 py-1.5 rounded-lg font-semibold text-slate-500 dark:text-slate-400 hover:text-[#002D72] dark:hover:text-blue-400 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#002D72]"
                  >
                    <span>View members</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <Pagination label="Groups" {...pagination} />
    </div>
  );
}
