import { Button } from '@/shared/components/Button';
import { useEffect, useState } from 'react';
import { adminApi } from '../api/adminApi';
import { AdminDataPanel } from './AdminDataPanel';
import { AdminActionsPanel } from './AdminActionsPanel';
import { AdminPreviewPanel } from './AdminPreviewPanel';
import { AdminDiagnosticsPanel } from './AdminDiagnosticsPanel';
import type { AdminPage } from '../types';
const sections = [
  'Overview',
  'Data',
  'Actions',
  'Preview',
  'Diagnostics',
  'Audit log',
] as const;
export function AdminConsole() {
  const [section, setSection] = useState<(typeof sections)[number]>('Overview'),
    [registry, setRegistry] = useState<Awaited<
      ReturnType<typeof adminApi.registry>
    > | null>(null),
    [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let active = true;
    void adminApi
      .registry()
      .then((value) => {
        if (active) setRegistry(value);
      })
      .catch((error) => {
        if (active) setError(error.message);
      });
    return () => {
      active = false;
    };
  }, []);
  return (
    <div className="mx-auto max-w-7xl space-y-5 px-3 py-5 sm:px-6">
      <h1 className="text-2xl font-semibold">CS Admin console</h1>
      <p className="text-sm text-slate-600 dark:text-slate-300">
        Administrative changes are audited. Protected text is masked until you
        explicitly reveal it.
      </p>
      <nav aria-label="Admin console sections" className="flex flex-wrap gap-2">
        {sections.map((name) => (
          <Button
            variant={section === name ? 'primary' : 'secondary'}
            aria-current={section === name ? 'page' : undefined}
            key={name}
            onClick={() => setSection(name)}
          >
            {name}
          </Button>
        ))}
      </nav>
      {error && (
        <p role="alert" className="rounded border border-red-300 p-4">
          {error}
        </p>
      )}
      {!registry && !error && <p role="status">Loading console…</p>}
      {registry && (
        <>
          {section === 'Overview' && <Overview />}
          {section === 'Data' && <AdminDataPanel tables={registry.tables} />}
          {section === 'Actions' && (
            <AdminActionsPanel actions={registry.actions} />
          )}
          {section === 'Preview' && <AdminPreviewPanel />}
          {section === 'Diagnostics' && <AdminDiagnosticsPanel />}
          {section === 'Audit log' && <AuditLog />}
        </>
      )}
    </div>
  );
}
function overviewLabel(key: string) {
  const labels: Record<string, string> = {
    carePartners: 'Care partners',
    pendingQueue: 'Pending review',
    auditEvents: 'Moderation activity',
    databaseTlsConfigured: 'Database TLS configured',
    developmentAuthPreviewsEnabled: 'Development auth previews',
    databaseResetEnabled: 'Database reset',
    allowedOrigins: 'Allowed origins',
  };
  return (
    labels[key] ||
    key
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, (letter) => letter.toUpperCase())
  );
}
function Overview() {
  const [data, setData] = useState<Record<string, unknown> | null>(null),
    [error, setError] = useState('');
  useEffect(() => {
    void adminApi
      .overview()
      .then(setData)
      .catch((error) => setError(error.message));
  }, []);
  return (
    <section>
      <h2 className="text-lg font-semibold">Overview</h2>
      {error && <p role="alert">{error}</p>}
      {!data && !error && (
        <p
          role="status"
          className="py-6 text-sm text-slate-600 dark:text-slate-300"
        >
          Loading overview…
        </p>
      )}
      {data && (
        <>
          <dl className="my-4 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
            {Object.entries((data.counts || {}) as Record<string, unknown>).map(
              ([key, value]) => (
                <div
                  key={key}
                  className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
                >
                  <dt className="text-sm font-medium text-slate-600 dark:text-slate-300">
                    {overviewLabel(key)}
                  </dt>
                  <dd className="mt-2 text-2xl font-bold tabular-nums">
                    {String(value)}
                  </dd>
                </div>
              ),
            )}
          </dl>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="font-semibold">Runtime configuration</h3>
            <dl className="mt-3 divide-y divide-slate-200 text-sm dark:divide-slate-700">
              {Object.entries(
                (data.securityStatus || {}) as Record<string, unknown>,
              ).map(([key, value]) => (
                <div
                  key={key}
                  className="grid gap-1 py-3 sm:grid-cols-2 sm:gap-4"
                >
                  <dt className="text-slate-600 dark:text-slate-300">
                    {overviewLabel(key)}
                  </dt>
                  <dd className="font-medium break-words">
                    {typeof value === 'boolean'
                      ? value
                        ? 'Enabled'
                        : 'Disabled'
                      : Array.isArray(value)
                        ? value.join(', ')
                        : String(value)}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <details className="mt-4 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <summary className="min-h-6 cursor-pointer text-sm font-semibold">
              Technical response
            </summary>
            <pre
              tabIndex={0}
              className="mt-3 max-h-80 overflow-auto whitespace-pre-wrap break-words text-xs"
            >
              {JSON.stringify(data, null, 2)}
            </pre>
          </details>
        </>
      )}
    </section>
  );
}
function AuditLog() {
  const [page, setPage] = useState(1),
    [data, setData] = useState<AdminPage | null>(null),
    [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    void adminApi
      .audit(page)
      .then((value) => {
        if (active) setData(value);
      })
      .catch((error) => {
        if (active) setError(error.message);
      });
    return () => {
      active = false;
    };
  }, [page]);
  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold">Append-only audit log</h2>
      {error && <p role="alert">{error}</p>}
      {data?.items.map((row) => (
        <article key={String(row.id)} className="rounded border p-3">
          <strong>
            {String(row.action)} · {String(row.target_table || '')}
          </strong>
          <p>
            {String(row.created_at)} · actor {String(row.actor_id)}
          </p>
          <p>{String(row.reason)}</p>
          <pre
            tabIndex={0}
            className="max-h-64 overflow-auto whitespace-pre-wrap break-words text-xs"
          >
            {JSON.stringify(
              {
                before: row.before,
                after: row.after,
                requestId: row.request_id,
              },
              null,
              2,
            )}
          </pre>
        </article>
      ))}
      <div className="flex items-center gap-3">
        <Button disabled={page <= 1} onClick={() => setPage(page - 1)}>
          Previous
        </Button>
        <span>Page {page}</span>
        <Button
          disabled={!data || page * 50 >= data.total}
          onClick={() => setPage(page + 1)}
        >
          Next
        </Button>
      </div>
    </section>
  );
}
