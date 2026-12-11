import { useEffect, useState } from 'react';
import { Lock, X } from 'lucide-react';
import { useDialogFocus } from '@/shared/hooks/useDialogFocus';
import { reportError } from '@/shared/lib/logger';
import { notificationApi } from '../api/notificationApi';

type Preferences = Awaited<
  ReturnType<typeof notificationApi.getEmailPreferences>
>;

export function NotificationPreferencesDialog({
  onClose,
}: {
  onClose: () => void;
}) {
  const [preferences, setPreferences] = useState<Preferences | null>(null);
  const [enabled, setEnabled] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const dialogRef = useDialogFocus(true, () => {
    if (!saving) onClose();
  });

  useEffect(() => {
    let cancelled = false;
    notificationApi
      .getEmailPreferences()
      .then((result) => {
        if (cancelled) return;
        setPreferences(result);
        setEnabled(result.enabled);
      })
      .catch((err) => {
        if (cancelled) return;
        reportError('Failed to load notification preferences:', err);
        setError('Could not load your notification preferences.');
      });
    return () => {
      cancelled = true;
    };
  }, [loadAttempt]);

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (!preferences || saving) return;
    setSaving(true);
    setError('');
    try {
      await notificationApi.saveEmailPreferences(enabled);
      onClose();
    } catch (err) {
      reportError('Failed to save notification preferences:', err);
      setError('Could not save your notification preferences. Try again.');
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-60 grid place-items-center bg-slate-900/50 p-4">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="notification-preferences-title"
        tabIndex={-1}
        className="flex max-h-[90vh] w-full max-w-lg md:max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-900"
      >
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-5 py-3 dark:border-slate-700">
          <h2
            id="notification-preferences-title"
            className="text-lg font-semibold"
          >
            Notification Preferences
          </h2>
          <button
            type="button"
            aria-label="Close notification preferences"
            disabled={saving}
            onClick={onClose}
            className="grid size-11 shrink-0 place-items-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="size-5" />
          </button>
        </div>
        {preferences ? (
          <form onSubmit={save} className="flex min-h-0 flex-col">
            <div className="grid gap-5 overflow-y-auto px-5 py-4 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-6">
              <p className="text-sm text-slate-600 dark:text-slate-300 md:col-span-2">
                Choose which notifications also arrive by email. In-app
                notifications continue to appear in your inbox.
              </p>
              <section
                aria-labelledby="required-notification-email"
                className="space-y-3 text-sm"
              >
                <h3
                  id="required-notification-email"
                  className="flex items-center gap-2 font-semibold"
                >
                  <Lock className="size-4" aria-hidden="true" /> Always sent by
                  email
                </h3>
                <dl className="space-y-2">
                  {preferences.options
                    .filter((option) => option.required)
                    .map((option) => (
                      <div key={option.id}>
                        <dt className="font-medium">{option.label}</dt>
                        <dd className="text-slate-600 dark:text-slate-300">
                          {option.description}
                        </dd>
                      </div>
                    ))}
                </dl>
              </section>
              <fieldset
                disabled={saving}
                className="min-w-0 space-y-2 border-t border-slate-200 pt-3 text-sm dark:border-slate-700 md:border-t-0 md:border-s md:ps-6 md:pt-0"
              >
                <legend className="pr-2 font-semibold">
                  Optional email alerts
                </legend>
                <div className="flex flex-wrap gap-x-4">
                  <button
                    type="button"
                    className="min-h-11 text-left font-medium underline"
                    disabled={!enabled.length}
                    onClick={() => setEnabled([])}
                  >
                    Turn off optional emails
                  </button>
                  <button
                    type="button"
                    className="min-h-11 text-left font-medium underline"
                    onClick={() =>
                      setEnabled(
                        preferences.options
                          .filter(
                            (option) =>
                              !option.required && option.defaultEnabled,
                          )
                          .map((option) => option.id),
                      )
                    }
                  >
                    Restore defaults
                  </button>
                </div>
                {preferences.options
                  .filter((option) => !option.required)
                  .map((option) => (
                    <label
                      key={option.id}
                      className="flex min-h-11 items-start gap-3 py-1"
                    >
                      <input
                        type="checkbox"
                        className="mt-1 size-4 shrink-0"
                        aria-labelledby={`notification-email-${option.id}-label`}
                        aria-describedby={`notification-email-${option.id}`}
                        checked={enabled.includes(option.id)}
                        onChange={(event) => {
                          const checked = event.currentTarget.checked;
                          setEnabled((previous) =>
                            checked
                              ? [...previous, option.id]
                              : previous.filter((id) => id !== option.id),
                          );
                        }}
                      />
                      <span>
                        <span
                          id={`notification-email-${option.id}-label`}
                          className="block font-medium"
                        >
                          {option.label}
                        </span>
                        <span
                          id={`notification-email-${option.id}`}
                          className="block text-slate-600 dark:text-slate-300"
                        >
                          {option.description}
                        </span>
                      </span>
                    </label>
                  ))}
              </fieldset>
            </div>
            <div className="border-t border-slate-200 px-5 py-3 dark:border-slate-700">
              {error && (
                <p
                  role="alert"
                  className="mb-2 text-sm text-red-700 dark:text-red-300"
                >
                  {error}
                </p>
              )}
              <button
                type="submit"
                disabled={saving}
                className="min-h-11 rounded-lg bg-[#002D72] px-4 text-sm font-semibold text-white disabled:opacity-60 dark:bg-blue-700"
              >
                {saving ? 'Saving…' : 'Save preferences'}
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-2 px-5 py-4 text-sm">
            {error ? (
              <>
                <p role="alert" className="text-red-700 dark:text-red-300">
                  {error}
                </p>
                <button
                  type="button"
                  className="min-h-11 font-semibold underline"
                  onClick={() => {
                    setError('');
                    setLoadAttempt(loadAttempt + 1);
                  }}
                >
                  Try again
                </button>
              </>
            ) : (
              <p role="status">Loading preferences…</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
