import { Button } from '@/shared/components/Button';
import { useDialogFocus } from '@/shared/hooks/useDialogFocus';
import { ShieldCheck, X } from 'lucide-react';
import { CommunityGuidelines } from './CommunityGuidelines';

interface CommunityGuidelinesModalProps {
  onClose: () => void;
}

export function CommunityGuidelinesModal({
  onClose,
}: CommunityGuidelinesModalProps) {
  const dialogRef = useDialogFocus(true, onClose);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
      role="presentation"
    >
      <div className="absolute inset-0" onClick={onClose} />

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="community-guidelines-modal-title"
        className="relative z-10 flex max-h-[85dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900"
      >
        <header className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-5 py-4 dark:border-slate-800 dark:bg-slate-800/80">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <div className="hidden shrink-0 rounded-lg bg-blue-100 p-2 text-[#002D72] dark:bg-blue-950 dark:text-blue-300 sm:block">
              <ShieldCheck className="h-5 w-5" />
            </div>

            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-300">
                Community Safety & Guidelines
              </p>
              <h2
                id="community-guidelines-modal-title"
                className="font-semibold text-slate-900 dark:text-white"
              >
                Community Guidelines
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Community Guidelines"
            className="min-h-11 min-w-11 shrink-0 rounded-lg p-2 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <div
          tabIndex={0}
          role="region"
          aria-label="Community Guidelines content"
          className="min-h-0 overflow-y-auto p-4 sm:p-5"
        >
          <CommunityGuidelines variant="embedded" />
        </div>

        <footer className="flex shrink-0 items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-5 py-3 dark:border-slate-800 dark:bg-slate-800/60">
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Care Partner Connect
          </span>

          <Button
            variant="primary"
            className="shrink-0 whitespace-nowrap"
            onClick={onClose}
          >
            Close
          </Button>
        </footer>
      </div>
    </div>
  );
}
