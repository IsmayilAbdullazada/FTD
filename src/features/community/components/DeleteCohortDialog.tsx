import { Trash2, X } from 'lucide-react';
import { getProperGroupName, type CommunityGroup } from '@/types';
import { useDialogFocus } from '@/shared/hooks/useDialogFocus';

interface DeleteCohortDialogProps {
  group: CommunityGroup | null;
  deleting: boolean;
  error: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export function DeleteCohortDialog({
  group,
  deleting,
  error,
  onCancel,
  onConfirm,
}: DeleteCohortDialogProps) {
  const dialogRef = useDialogFocus(group !== null, () => {
    if (!deleting) {
      onCancel();
    }
  });

  if (!group) return null;

  return (
    <div
      onClick={() => {
        if (!deleting) onCancel();
      }}
      className="fixed inset-0 bg-slate-900/60 dark:bg-black/70 backdrop-blur-2xs z-50 flex items-center justify-center p-4"
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Delete community group"
        aria-busy={deleting}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 max-w-md w-full max-h-[90dvh] overflow-y-auto transition-colors"
      >
        {/* Dialog header */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-full bg-red-50 dark:bg-red-950/40">
              <Trash2 className="w-5 h-5 text-red-600 dark:text-red-400" />
            </div>

            <h3 className="font-semibold text-base text-slate-900 dark:text-white">
              Delete Group
            </h3>
          </div>

          <button
            type="button"
            aria-label="Close delete group dialog"
            onClick={onCancel}
            disabled={deleting}
            className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 rounded cursor-pointer disabled:opacity-50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Confirmation message */}
        <div className="p-4 space-y-3 text-sm">
          <p className="text-slate-700 dark:text-slate-300">
            Are you sure you want to permanently delete{' '}
            <span className="font-semibold">
              {getProperGroupName(group)}
            </span>
            ?
          </p>

          <p className="text-slate-500 dark:text-slate-400">
            This action cannot be undone. Care partner accounts
            and access to the general discussion board will not
            be affected.
          </p>

          <div className="rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 text-xs text-slate-600 dark:text-slate-300">
            Only groups without associated members, discussions,
            or invitations can be deleted.
          </div>

          {/* Backend error message */}
          {error && (
            <div
              role="alert"
              className="p-3 rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-300 text-sm"
            >
              {error}
            </div>
          )}

          {/* Dialog actions */}
          <div className="flex flex-wrap items-center justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={onCancel}
              disabled={deleting}
              className="px-4 py-2 rounded-lg text-sm font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={onConfirm}
              disabled={deleting}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg text-sm font-semibold transition cursor-pointer"
            >
              {deleting ? 'Deleting...' : 'Delete Group'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}