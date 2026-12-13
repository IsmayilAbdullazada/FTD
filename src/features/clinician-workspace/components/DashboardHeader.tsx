import {
  AlertCircle,
  CheckCircle,
  MessageSquare,
  Plus,
  UserPlus,
  X,
} from 'lucide-react';
import type { Condition } from '@/types';

interface DashboardHeaderProps {
  audienceFilter: 'all' | Condition;
  actionSuccessNotice: string | null;
  onAudienceFilterChange: (filter: 'all' | Condition) => void;
  onCreatePost: () => void;
  onCreateCohort: () => void;
  onOpenInvite: () => void;
  onOpenAudit: () => void;
  onDismissNotice: () => void;
}

export function DashboardHeader({
  audienceFilter,
  actionSuccessNotice,
  onAudienceFilterChange,
  onCreatePost,
  onCreateCohort,
  onOpenInvite,
  onOpenAudit,
  onDismissNotice,
}: DashboardHeaderProps) {
  return (
    <>
      {/* TOP HEADER */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 pb-3.5 sm:pb-4 border-b border-slate-200 dark:border-slate-800 transition-colors">
        <div>
          <h1 className="font-serif text-xl sm:text-2xl lg:text-3xl font-semibold text-slate-900 dark:text-white tracking-tight">
            Dashboard
          </h1>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2.5 w-full sm:w-auto">
          <button
            onClick={onCreatePost}
            className="min-h-11 flex-1 sm:flex-initial px-3 sm:px-4 py-1.5 sm:py-2.5 bg-emerald-700 hover:bg-emerald-700 text-white rounded-lg sm:rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition shadow-xs whitespace-nowrap cursor-pointer"
          >
            <MessageSquare className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span>New Post</span>
          </button>

          <button
            onClick={onCreateCohort}
            className="min-h-11 flex-1 sm:flex-initial px-3 sm:px-4 py-1.5 sm:py-2.5 bg-[#002D72] hover:bg-blue-900 dark:bg-blue-600 dark:hover:bg-blue-500 text-white rounded-lg sm:rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition shadow-xs whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span>New Group</span>
          </button>

          <button
            onClick={onOpenInvite}
            className="min-h-11 flex-1 sm:flex-initial px-3 sm:px-4 py-1.5 sm:py-2.5 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 rounded-lg sm:rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition shadow-xs whitespace-nowrap cursor-pointer"
          >
            <UserPlus className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-500 dark:text-slate-400" />
            <span>Invite Member</span>
          </button>

          <button
            onClick={onOpenAudit}
            className="min-h-11 px-2.5 sm:px-3.5 py-1.5 sm:py-2 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg sm:rounded-xl text-xs sm:text-sm font-medium transition whitespace-nowrap cursor-pointer"
          >
            Activity Log
          </button>
        </div>
      </div>

      {actionSuccessNotice &&
        (() => {
          const isError =
            /^(error|failed|could not|unable|please )/i.test(
              actionSuccessNotice.trim(),
            ) || /failed to|could not/i.test(actionSuccessNotice);
          return (
            <div
              role={isError ? 'alert' : 'status'}
              className={`border text-xs sm:text-sm px-3.5 py-2 sm:py-2.5 rounded-xl flex items-center justify-between gap-2 ${
                isError
                  ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900/60 text-rose-900 dark:text-rose-200'
                  : 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900/60 text-emerald-900 dark:text-emerald-200'
              }`}
            >
              <div className="flex items-center gap-2">
                {isError ? (
                  <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                ) : (
                  <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                )}
                <span className="font-medium">{actionSuccessNotice}</span>
              </div>
              <button
                type="button"
                aria-label="Dismiss notification"
                onClick={onDismissNotice}
                className={`cursor-pointer ${
                  isError
                    ? 'text-rose-700 dark:text-rose-400 hover:text-rose-900 dark:hover:text-rose-200'
                    : 'text-emerald-700 dark:text-emerald-400 hover:text-emerald-900 dark:hover:text-emerald-200'
                }`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          );
        })()}

      {/* Viewing Filter */}
      <div className="flex items-center gap-2 text-xs">
        <span className="font-semibold text-slate-600 dark:text-slate-400">
          Viewing:
        </span>
        <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg font-semibold">
          {(['all', 'FTD', 'AD'] as const).map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => onAudienceFilterChange(opt)}
              aria-pressed={audienceFilter === opt}
              className={`min-h-11 px-3 sm:px-4 py-1 rounded-md transition cursor-pointer text-xs ${
                audienceFilter === opt
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs font-bold'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              {opt === 'all' ? 'All' : opt}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
