import { FileText, Layers, MessageSquare, Shield, Users } from 'lucide-react';
import type { ClinicianDashboardTab } from '@/features/clinician-workspace/types';

interface DashboardNavigationProps {
  activeTab: ClinicianDashboardTab;
  pendingCount: number;
  discussionCount: number;
  activeGuideCount: number;
  guideCount: number;
  cohortCount: number;
  memberCount: number;
  onTabChange: (tab: ClinicianDashboardTab) => void;
}

export function DashboardNavigation({
  activeTab,
  pendingCount,
  discussionCount,
  activeGuideCount,
  guideCount,
  cohortCount,
  memberCount,
  onTabChange,
}: DashboardNavigationProps) {
  return (
    <>
      {/* 5 STAT CARDS */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3 lg:gap-4">
        <button
          type="button"
          onClick={() => onTabChange('queue')}
          aria-pressed={activeTab === 'queue'}
          className={`text-left min-w-0 p-3 sm:p-3.5 lg:p-4 rounded-xl sm:rounded-2xl border transition cursor-pointer ${
            activeTab === 'queue'
              ? 'bg-amber-50/60 dark:bg-amber-950/30 border-amber-300 dark:border-amber-800 ring-1 ring-amber-300 dark:ring-amber-800'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 shadow-xs'
          }`}
        >
          <div className="flex items-center justify-between text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            <span className="font-semibold text-slate-700 dark:text-slate-300">
              Pending
            </span>
            <Shield className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          </div>
          <div className="mt-1.5 sm:mt-2 flex items-baseline gap-1.5">
            <span className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
              {pendingCount}
            </span>
            <span className="text-xs text-slate-600 dark:text-slate-400 truncate">
              {pendingCount === 1 ? 'item' : 'items'}
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onTabChange('discussions')}
          aria-pressed={activeTab === 'discussions'}
          className={`text-left min-w-0 p-3 sm:p-3.5 lg:p-4 rounded-xl sm:rounded-2xl border transition cursor-pointer ${
            activeTab === 'discussions'
              ? 'bg-indigo-50/60 dark:bg-indigo-950/30 border-indigo-300 dark:border-indigo-800 ring-1 ring-indigo-300 dark:ring-indigo-800'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 shadow-xs'
          }`}
        >
          <div className="flex items-center justify-between text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            <span className="font-semibold text-slate-700 dark:text-slate-300">
              Discussions
            </span>
            <MessageSquare className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          </div>
          <div className="mt-1.5 sm:mt-2 flex items-baseline gap-1.5">
            <span className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
              {discussionCount}
            </span>
            <span className="text-xs text-slate-600 dark:text-slate-400">
              posts
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onTabChange('chatbot-knowledge')}
          aria-pressed={activeTab === 'chatbot-knowledge'}
          className={`text-left min-w-0 p-3 sm:p-3.5 lg:p-4 rounded-xl sm:rounded-2xl border transition cursor-pointer ${
            activeTab === 'chatbot-knowledge'
              ? 'bg-blue-50/60 dark:bg-blue-950/30 border-blue-300 dark:border-blue-800 ring-1 ring-blue-300 dark:ring-blue-800'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 shadow-xs'
          }`}
        >
          <div className="flex items-center justify-between text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            <span className="font-semibold text-slate-700 dark:text-slate-300">
              Guides
            </span>
            <FileText className="w-4 h-4 text-[#002D72] dark:text-blue-400" />
          </div>
          <div className="mt-1.5 sm:mt-2 flex items-baseline gap-1.5">
            <span className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
              {activeGuideCount}
            </span>
            <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400 truncate">
              active
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onTabChange('cohorts')}
          aria-pressed={activeTab === 'cohorts'}
          className={`text-left min-w-0 p-3 sm:p-3.5 lg:p-4 rounded-xl sm:rounded-2xl border transition cursor-pointer ${
            activeTab === 'cohorts'
              ? 'bg-blue-50/60 dark:bg-blue-950/30 border-blue-300 dark:border-blue-800 ring-1 ring-blue-300 dark:ring-blue-800'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 shadow-xs'
          }`}
        >
          <div className="flex items-center justify-between text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            <span className="font-semibold text-slate-700 dark:text-slate-300">
              Groups
            </span>
            <Layers className="w-4 h-4 text-[#002D72] dark:text-blue-400" />
          </div>
          <div className="mt-1.5 sm:mt-2 flex items-baseline gap-1.5">
            <span className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
              {cohortCount}
            </span>
            <span className="text-xs text-slate-600 dark:text-slate-400">
              regions
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onTabChange('members')}
          aria-pressed={activeTab === 'members'}
          className={`text-left min-w-0 p-3 sm:p-3.5 lg:p-4 rounded-xl sm:rounded-2xl border transition cursor-pointer ${
            activeTab === 'members'
              ? 'bg-emerald-50/60 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800 ring-1 ring-emerald-300 dark:ring-emerald-800'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-750 shadow-xs'
          }`}
        >
          <div className="flex items-center justify-between text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            <span className="font-semibold text-slate-700 dark:text-slate-300">
              Members
            </span>
            <Users className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="mt-1.5 sm:mt-2 flex items-baseline gap-1.5">
            <span className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
              {memberCount}
            </span>
            <span className="text-xs text-slate-600 dark:text-slate-400">
              care partners
            </span>
          </div>
        </button>
      </div>

      {/* TABS */}
      <div className="border-b border-slate-200 dark:border-slate-800 transition-colors">
        <nav
          aria-label="Dashboard sections"
          className="flex items-center gap-3 sm:gap-5 lg:gap-6 text-sm font-semibold overflow-x-auto no-scrollbar flex-nowrap"
        >
          <button
            onClick={() => onTabChange('queue')}
            aria-current={activeTab === 'queue' ? 'page' : undefined}
            className={`min-h-11 pt-2 pb-2.5 sm:pb-3 flex items-center gap-1.5 sm:gap-2 border-b-2 transition whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'queue'
                ? 'border-[#002D72] dark:border-blue-400 text-[#002D72] dark:text-blue-400 font-bold'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span>Pending Posts & Replies</span>
            {pendingCount > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-amber-700 text-white text-xs font-bold tabular-nums">
                {pendingCount}
              </span>
            )}
          </button>

          <button
            onClick={() => onTabChange('discussions')}
            aria-current={activeTab === 'discussions' ? 'page' : undefined}
            className={`min-h-11 pt-2 pb-2.5 sm:pb-3 flex items-center gap-1.5 sm:gap-2 border-b-2 transition whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'discussions'
                ? 'border-[#002D72] dark:border-blue-400 text-[#002D72] dark:text-blue-400 font-bold'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span>Discussions</span>
            <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-bold tabular-nums">
              {discussionCount}
            </span>
          </button>

          <button
            onClick={() => onTabChange('chatbot-knowledge')}
            aria-current={
              activeTab === 'chatbot-knowledge' ? 'page' : undefined
            }
            className={`min-h-11 pt-2 pb-2.5 sm:pb-3 flex items-center gap-1.5 sm:gap-2 border-b-2 transition whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'chatbot-knowledge'
                ? 'border-[#002D72] dark:border-blue-400 text-[#002D72] dark:text-blue-400 font-bold'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span>Guides</span>
            <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-bold tabular-nums">
              {guideCount}
            </span>
          </button>

          <button
            onClick={() => onTabChange('cohorts')}
            aria-current={activeTab === 'cohorts' ? 'page' : undefined}
            className={`min-h-11 pt-2 pb-2.5 sm:pb-3 flex items-center gap-1.5 sm:gap-2 border-b-2 transition whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'cohorts'
                ? 'border-[#002D72] dark:border-blue-400 text-[#002D72] dark:text-blue-400 font-bold'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span>Groups</span>
            <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-bold tabular-nums">
              {cohortCount}
            </span>
          </button>

          <button
            onClick={() => onTabChange('members')}
            aria-current={activeTab === 'members' ? 'page' : undefined}
            className={`min-h-11 pt-2 pb-2.5 sm:pb-3 flex items-center gap-1.5 sm:gap-2 border-b-2 transition whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'members'
                ? 'border-[#002D72] dark:border-blue-400 text-[#002D72] dark:text-blue-400 font-bold'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span>Members</span>
            <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-bold tabular-nums">
              {memberCount}
            </span>
          </button>
        </nav>
      </div>
    </>
  );
}
