import { reportError } from '@/shared/lib/logger';
import { useDialogFocus } from '@/shared/hooks/useDialogFocus';
import React, { useState, useEffect, useEffectEvent, useRef } from 'react';
import { useAutoRefresh } from '@/shared/hooks/useAutoRefresh';
import { REFRESH_INTERVALS } from '@/shared/config/refreshIntervals';
import {
  AlertCircle,
  Search,
  Plus,
  X,
  ExternalLink,
  FileText,
  Trash2,
  CheckCircle2,
  FlaskConical,
  Pill,
  Microscope,
  MessageSquareQuote,
} from 'lucide-react';
import { contentApi } from '@/features/content/api/contentApi';
import { AudienceBadge } from '@/shared/components/AudienceBadge';
import {
  ClinicUpdate,
  CurrentUser,
  TrialStatus,
  UpdateCategory,
  UpdateSection,
} from '@/types';

const CATEGORY_META: Record<
  UpdateCategory,
  { label: string; badge: string; Icon: React.ElementType }
> = {
  CLINICAL_TRIAL: {
    label: 'Clinical Trials',
    badge:
      'bg-violet-50 dark:bg-violet-950/50 text-violet-800 dark:text-violet-300 border-violet-100 dark:border-violet-900/60',
    Icon: FlaskConical,
  },
  MEDICATION: {
    label: 'New Medications',
    badge:
      'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border-emerald-100 dark:border-emerald-900/60',
    Icon: Pill,
  },
  RESEARCH: {
    label: 'Scientific Discoveries',
    badge:
      'bg-blue-50 dark:bg-blue-950/50 text-[#002D72] dark:text-blue-300 border-blue-100 dark:border-blue-900/60',
    Icon: Microscope,
  },
  ANNOUNCEMENT: {
    label: 'Clinic Announcements',
    badge:
      'bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border-amber-100 dark:border-amber-900/60',
    Icon: MessageSquareQuote,
  },
};

const SECTIONS: Record<UpdateSection, string> = {
  RESOURCES: 'Resources',
  RESEARCH_PARTICIPATION: 'Resources for Research Participation',
};

const CONDITION_LABEL: Record<ClinicUpdate['condition'], string> = {
  FTD: 'FTD',
  AD: "Alzheimer's",
  BOTH: "FTD & Alzheimer's",
};

export const UpdatesPage: React.FC<{ currentUser: CurrentUser }> = ({
  currentUser,
}) => {
  const canEdit =
    currentUser.role === 'CLINICIAN_MODERATOR' ||
    currentUser.role === 'SYSTEM_ADMIN';

  const [updates, setUpdates] = useState<ClinicUpdate[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [section, setSection] = useState<UpdateSection>('RESOURCES');
  const [attachmentFile, setAttachmentFile] = useState<File | null>(null);
  const attachmentInput = useRef<HTMLInputElement>(null);
  const uploadedAttachment = useRef<{
    file: File;
    upload: NonNullable<ClinicUpdate['attachment']>;
  } | null>(null);
  const [createError, setCreateError] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | UpdateCategory>(
    'ALL',
  );
  const [conditionFilter, setConditionFilter] = useState<'ALL' | 'FTD' | 'AD'>(
    'ALL',
  );
  const [active, setActive] = useState<ClinicUpdate | null>(null);
  const [pendingDelete, setPendingDelete] = useState<ClinicUpdate | null>(null);

  const [showAddModal, setShowAddModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const updatesRequestVersion = useRef(0);
  const updatesRequestInProgress = useRef(false);
  const updatesMutationInProgress = useRef(false);
  const updatesMutationVersion = useRef(0);
  const [toast, setToast] = useState<string | null>(null);
  const [toastTone, setToastTone] = useState<'success' | 'error'>('success');
  const [form, setForm] = useState({
    section: 'RESOURCES' as UpdateSection,
    title: '',
    summary: '',
    body: '',
    category: 'CLINICAL_TRIAL' as UpdateCategory,
    condition: 'FTD' as ClinicUpdate['condition'],
    trialStatus: 'RECRUITING' as TrialStatus,
    externalUrl: '',
  });

  const detailDialogRef = useDialogFocus(
    Boolean(active && !pendingDelete),
    () => setActive(null),
  );
  const closeAddModal = () => {
    if (isSubmitting) return;
    setShowAddModal(false);
    setAttachmentFile(null);
    uploadedAttachment.current = null;
  };
  const addDialogRef = useDialogFocus(
    Boolean(canEdit && showAddModal),
    closeAddModal,
  );
  const deleteDialogRef = useDialogFocus(
    Boolean(canEdit && pendingDelete),
    () => setPendingDelete(null),
  );

  const showToast = (msg: string, tone: 'success' | 'error' = 'success') => {
    setToastTone(tone);
    setToast(msg);
    setTimeout(() => setToast(null), tone === 'error' ? 4500 : 3500);
  };

  const loadUpdates = async (background = false) => {
    if (
      background &&
      (updatesRequestInProgress.current || updatesMutationInProgress.current)
    ) {
      return;
    }

    const requestVersion = ++updatesRequestVersion.current;
    const mutationVersion = updatesMutationVersion.current;

    updatesRequestInProgress.current = true;

    if (!background) {
      setLoading(true);
      setLoadError(false);
    }

    try {
      const data = await contentApi.getUpdates();

      if (
        requestVersion !== updatesRequestVersion.current ||
        mutationVersion !== updatesMutationVersion.current ||
        updatesMutationInProgress.current
      ) {
        return;
      }

      setUpdates(data);
      setLoadError(false);

      // Preserve the selected update using the latest data.
      setActive((previous) =>
        previous
          ? (data.find((item) => item.id === previous.id) ?? null)
          : null,
      );
    } catch (err) {
      reportError('Failed to load updates:', err);

      if (!background && requestVersion === updatesRequestVersion.current) {
        setLoadError(true);
      }
    } finally {
      if (requestVersion === updatesRequestVersion.current) {
        updatesRequestInProgress.current = false;
        setLoading(false);
      }
    }
  };

  const loadUpdatesEffect = useEffectEvent(() => loadUpdates());

  useEffect(() => {
    const requestVersion = updatesRequestVersion;
    setUpdates([]);
    setActive(null);
    void loadUpdatesEffect();

    return () => {
      requestVersion.current++;
      updatesRequestInProgress.current = false;
    };
  }, [currentUser.id, loadAttempt]);

  useAutoRefresh({
    onRefresh: () => loadUpdates(true),
    intervalMs: REFRESH_INTERVALS.UPDATES,
    enabled: !loading && !showAddModal && !pendingDelete && !isSubmitting,
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !form.title.trim() ||
      !form.body.trim() ||
      isSubmitting ||
      updatesMutationInProgress.current
    )
      return;

    updatesMutationInProgress.current = true;
    updatesMutationVersion.current++;

    setIsSubmitting(true);
    setCreateError('');
    try {
      if (
        attachmentFile &&
        uploadedAttachment.current?.file !== attachmentFile
      ) {
        uploadedAttachment.current = {
          file: attachmentFile,
          upload: await contentApi.uploadUpdateAttachment(attachmentFile),
        };
      }
      const created = await contentApi.createUpdate({
        title: form.title.trim(),
        summary: form.summary.trim() || form.title.trim(),
        body: form.body.trim(),
        category: form.category,
        section: form.section,
        attachment: attachmentFile
          ? uploadedAttachment.current?.upload
          : undefined,
        condition: form.condition,
        trialStatus:
          form.category === 'CLINICAL_TRIAL' ? form.trialStatus : undefined,
        externalUrl: form.externalUrl.trim() || undefined,
      });
      setUpdates((prev) => [created, ...prev]);
      setShowAddModal(false);
      setSection(created.section);
      setCategoryFilter('ALL');
      setConditionFilter('ALL');
      setSearchQuery('');
      setAttachmentFile(null);
      uploadedAttachment.current = null;
      setForm({ ...form, title: '', summary: '', body: '', externalUrl: '' });
      showToast(`Update "${created.title}" published.`, 'success');
    } catch (err) {
      reportError('Request failed', err);
      setCreateError(
        err instanceof Error
          ? err.message
          : 'Could not publish update. Please try again.',
      );
    } finally {
      updatesMutationInProgress.current = false;
      updatesMutationVersion.current++;
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (u: ClinicUpdate) => {
    if (updatesMutationInProgress.current) return;

    updatesMutationInProgress.current = true;
    updatesMutationVersion.current++;

    try {
      await contentApi.deleteUpdate(u.id);
      setUpdates((prev) => prev.filter((x) => x.id !== u.id));
      setActive(null);
      setPendingDelete(null);
      showToast(`Update "${u.title}" deleted.`, 'success');
    } catch (err) {
      reportError('Failed to delete update:', err);
      showToast('Could not delete update. Please try again.', 'error');
    } finally {
      updatesMutationInProgress.current = false;
      updatesMutationVersion.current++;
    }
  };

  const filtered = updates.filter((u) => {
    const query = searchQuery.trim().toLowerCase();

    const matchesSearch =
      u.title.toLowerCase().includes(query) ||
      u.summary.toLowerCase().includes(query) ||
      u.body.toLowerCase().includes(query);

    const matchesCategory =
      categoryFilter === 'ALL' || u.category === categoryFilter;

    const matchesCondition =
      conditionFilter === 'ALL' ||
      u.condition === 'BOTH' ||
      u.condition === conditionFilter;

    return (
      u.section === section &&
      matchesSearch &&
      matchesCategory &&
      matchesCondition
    );
  });

  const inputCls =
    'w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#002D72] dark:focus:ring-blue-500 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500';

  return (
    <div className="page-shell py-5 sm:py-7 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white tracking-tight">
            Resources and Research
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 font-sans">
            Handouts, support resources, research opportunities, science news,
            and clinic announcements.
          </p>
        </div>
        {canEdit && (
          <button
            onClick={() => {
              const category =
                section === 'RESEARCH_PARTICIPATION'
                  ? 'CLINICAL_TRIAL'
                  : 'ANNOUNCEMENT';
              setForm({ ...form, section, category });
              setCreateError('');
              setShowAddModal(true);
            }}
            className="px-4 py-2.5 bg-[#002D72] hover:bg-blue-900 dark:bg-blue-600 dark:hover:bg-blue-500 text-white rounded-xl text-sm font-semibold flex items-center gap-2 transition shrink-0 shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Update</span>
          </button>
        )}
      </div>

      {toast && (
        <div
          role={toastTone === 'error' ? 'alert' : 'status'}
          className={`border text-sm px-4 py-2.5 rounded-xl flex items-center justify-between animate-in fade-in ${
            toastTone === 'error'
              ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900/60 text-rose-900 dark:text-rose-200'
              : 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900/60 text-emerald-900 dark:text-emerald-200'
          }`}
        >
          <span>{toast}</span>
          {toastTone === 'error' ? (
            <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          )}
        </div>
      )}

      <nav
        aria-label="Resource sections"
        className="flex flex-wrap gap-2 border-b border-slate-200 pb-3 dark:border-slate-800"
      >
        {(Object.keys(SECTIONS) as UpdateSection[]).map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={section === value}
            onClick={() => {
              setSection(value);
              setCategoryFilter('ALL');
            }}
            className="min-h-11 rounded-lg border border-slate-200 px-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 aria-pressed:border-[#002D72] aria-pressed:bg-blue-50 aria-pressed:text-[#002D72] dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 dark:aria-pressed:border-blue-400 dark:aria-pressed:bg-blue-950 dark:aria-pressed:text-blue-200"
          >
            {SECTIONS[value]}
          </button>
        ))}
      </nav>

      {/* Search + filters */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-600 dark:text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search trials, medications, research, announcements..."
            className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-300 dark:border-slate-700 focus:outline-none focus:ring-1 focus:ring-[#002D72] dark:focus:ring-blue-500 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 shadow-2xs"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label
            htmlFor="update-category"
            className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium"
          >
            Topic:
          </label>
          <select
            id="update-category"
            value={categoryFilter}
            onChange={(e) =>
              setCategoryFilter(e.target.value as 'ALL' | UpdateCategory)
            }
            className="flex-1 sm:flex-initial min-w-0 px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-medium text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-[#002D72] dark:focus:ring-blue-500 shadow-2xs cursor-pointer"
          >
            <option value="ALL">All Updates</option>
            {Object.entries(CATEGORY_META).map(([key, m]) => (
              <option key={key} value={key}>
                {m.label}
              </option>
            ))}
          </select>
          {canEdit && (
            <select
              aria-label="Filter updates by condition"
              value={conditionFilter}
              onChange={(e) =>
                setConditionFilter(e.target.value as 'ALL' | 'FTD' | 'AD')
              }
              className="flex-1 sm:flex-initial min-w-0 px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-medium text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-[#002D72] dark:focus:ring-blue-500 shadow-2xs cursor-pointer"
            >
              <option value="ALL">All Conditions</option>
              <option value="FTD">FTD</option>
              <option value="AD">Alzheimer's</option>
            </select>
          )}
        </div>
      </div>

      {/* List */}
      {loadError ? (
        <div
          role="alert"
          className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-rose-900 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-100"
        >
          <h2 className="font-semibold">Updates could not be loaded</h2>
          <p className="mt-1 text-sm">
            Please try again to see the latest updates.
          </p>
          <button
            type="button"
            onClick={() => setLoadAttempt((value) => value + 1)}
            className="mt-3 min-h-11 rounded-xl border border-current px-4 text-sm font-semibold"
          >
            Try again
          </button>
        </div>
      ) : loading ? (
        <div
          role="status"
          className="py-20 text-center text-slate-600 dark:text-slate-400 text-sm"
        >
          Loading updates...
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-10 text-center text-slate-500 dark:text-slate-400 text-sm space-y-2">
          <p className="font-semibold text-slate-700 dark:text-slate-200">
            No updates found.
          </p>
          <p className="text-slate-600 dark:text-slate-400 text-xs sm:text-sm">
            Try different keywords or filters.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {filtered.map((u) => {
            const meta = CATEGORY_META[u.category];
            return (
              <article
                key={u.id}
                onClick={() => setActive(u)}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 space-y-3 hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-xs transition-all cursor-pointer flex flex-col justify-between group text-left"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2 min-w-0">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border text-[11px] font-semibold ${meta.badge}`}
                    >
                      <meta.Icon className="w-3.5 h-3.5" />
                      {meta.label}
                    </span>
                    {canEdit && <AudienceBadge condition={u.condition} />}
                    <div className="ml-auto flex items-center gap-3 shrink-0">
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {new Date(u.createdAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </span>
                      {canEdit && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setPendingDelete(u);
                          }}
                          aria-label="Delete update"
                          className="p-1.5 text-slate-400 hover:text-red-600 dark:hover:text-red-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  <h3 className="font-serif font-semibold text-lg sm:text-xl text-slate-900 dark:text-white leading-snug group-hover:text-[#002D72] dark:group-hover:text-blue-400 transition">
                    <button
                      type="button"
                      className="text-left rounded-sm cursor-pointer"
                      onClick={(event) => {
                        event.stopPropagation();
                        setActive(u);
                      }}
                    >
                      {u.title}
                    </button>
                  </h3>
                  <p className="text-sm sm:text-[15px] text-slate-600 dark:text-slate-300 line-clamp-3 leading-relaxed font-sans">
                    {u.summary}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs sm:text-sm">
                  <div className="flex items-center gap-2">
                    <span className="text-slate-500 dark:text-slate-400 font-medium">
                      {CONDITION_LABEL[u.condition]}
                    </span>
                    {u.category === 'CLINICAL_TRIAL' && u.trialStatus && (
                      <span
                        className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                          u.trialStatus === 'RECRUITING'
                            ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900/60'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {u.trialStatus === 'RECRUITING'
                          ? 'Recruiting'
                          : 'Closed'}
                      </span>
                    )}
                  </div>
                  {u.attachment && (
                    <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300">
                      <FileText className="size-4" /> PDF
                    </span>
                  )}
                  <span className="text-[#002D72] dark:text-blue-400 font-semibold group-hover:underline">
                    Read more →
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Detail modal */}
      {active && (
        <div
          onClick={() => setActive(null)}
          className="fixed inset-0 bg-slate-900/50 dark:bg-black/70 backdrop-blur-2xs z-50 flex items-center justify-center p-4 cursor-pointer"
        >
          <div
            ref={detailDialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={active.title}
            tabIndex={-1}
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 cursor-default outline-none"
          >
            <div className="p-5 sm:p-6 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-4">
              <div className="space-y-1.5">
                <span className="text-xs font-semibold text-[#002D72] dark:text-blue-400 uppercase tracking-wider">
                  {CATEGORY_META[active.category].label} ·{' '}
                  {CONDITION_LABEL[active.condition]}
                  {active.category === 'CLINICAL_TRIAL' && active.trialStatus
                    ? ` · ${active.trialStatus === 'RECRUITING' ? 'Recruiting' : 'Closed'}`
                    : ''}
                </span>
                <h2 className="font-serif text-xl sm:text-2xl font-semibold text-slate-900 dark:text-white leading-snug tracking-tight">
                  {active.title}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Posted {new Date(active.createdAt).toLocaleDateString()}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close update details"
                onClick={() => setActive(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 sm:p-7 overflow-y-auto space-y-5 text-sm sm:text-base leading-relaxed text-slate-700 dark:text-slate-300">
              <div className="bg-blue-50/70 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900/60 rounded-xl p-4 text-sm text-slate-800 dark:text-slate-200 space-y-1.5">
                <div className="font-semibold text-[#002D72] dark:text-blue-400 text-xs uppercase tracking-wider">
                  Summary
                </div>
                <p>{active.summary}</p>
              </div>
              <div className="whitespace-pre-line text-sm sm:text-[15px] text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-slate-800/60 p-5 rounded-xl border border-slate-200/80 dark:border-slate-700/60">
                {active.body}
              </div>
            </div>

            <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/90 flex items-center justify-between text-xs sm:text-sm gap-3">
              <div className="min-w-0 flex flex-wrap items-center gap-4">
                {active.attachment && (
                  <a
                    href={active.attachment.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-semibold text-[#002D72] hover:underline dark:text-blue-400"
                  >
                    <FileText className="size-4" />
                    Open PDF
                    <span className="sr-only">
                      {' '}
                      {active.attachment.fileName}
                    </span>
                  </a>
                )}
                {active.externalUrl ? (
                  <a
                    href={active.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#002D72] dark:text-blue-400 hover:underline font-semibold flex items-center gap-1.5"
                  >
                    <span>Learn more</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                ) : (
                  <span className="text-slate-600 dark:text-slate-400">
                    Johns Hopkins Medicine
                  </span>
                )}
                {canEdit && (
                  <button
                    onClick={() => setPendingDelete(active)}
                    className="text-red-600 dark:text-red-400 hover:underline font-semibold flex items-center gap-1"
                  >
                    <Trash2 className="w-4 h-4" /> Delete
                  </button>
                )}
              </div>
              <button
                onClick={() => setActive(null)}
                className="min-h-11 shrink-0 whitespace-nowrap px-5 py-2 bg-slate-800 hover:bg-slate-900 dark:bg-slate-700 dark:hover:bg-slate-600 text-white rounded-xl font-semibold transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add modal (clinicians only) */}
      {canEdit && showAddModal && (
        <div
          onClick={closeAddModal}
          className="fixed inset-0 bg-slate-900/50 dark:bg-black/70 backdrop-blur-2xs z-50 flex items-center justify-center p-4 cursor-pointer"
        >
          <div
            ref={addDialogRef}
            role="dialog"
            aria-modal="true"
            aria-label="Add Update"
            tabIndex={-1}
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 max-w-xl w-full max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 cursor-default outline-none"
          >
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-sm text-slate-900 dark:text-white">
                  Add Update
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Published to care partners in the selected condition audience.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close dialog"
                disabled={isSubmitting}
                onClick={closeAddModal}
                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={handleCreate}
              className="p-4 overflow-y-auto space-y-3.5 text-xs flex-1"
            >
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Title
                </label>
                <input
                  aria-label="Title"
                  className={inputCls}
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  required
                />
              </div>

              <label className="block space-y-1 font-semibold text-slate-700 dark:text-slate-300">
                <span>Section</span>
                <select
                  className={inputCls}
                  value={form.section}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      section: e.target.value as UpdateSection,
                    })
                  }
                >
                  {(Object.keys(SECTIONS) as UpdateSection[]).map((value) => (
                    <option key={value} value={value}>
                      {SECTIONS[value]}
                    </option>
                  ))}
                </select>
              </label>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Category
                  </label>
                  <select
                    aria-label="Category"
                    className={inputCls}
                    value={form.category}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        category: e.target.value as UpdateCategory,
                      })
                    }
                  >
                    {Object.entries(CATEGORY_META).map(([key, m]) => (
                      <option key={key} value={key}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Condition
                  </label>
                  <select
                    aria-label="Condition"
                    className={inputCls}
                    value={form.condition}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        condition: e.target.value as ClinicUpdate['condition'],
                      })
                    }
                  >
                    <option value="FTD">FTD</option>
                    <option value="AD">Alzheimer's</option>
                    <option value="BOTH">Both</option>
                  </select>
                </div>
              </div>

              {form.category === 'CLINICAL_TRIAL' && (
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Trial Status
                  </label>
                  <select
                    aria-label="Trial Status"
                    className={inputCls}
                    value={form.trialStatus}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        trialStatus: e.target.value as TrialStatus,
                      })
                    }
                  >
                    <option value="RECRUITING">Recruiting</option>
                    <option value="CLOSED">Closed</option>
                  </select>
                </div>
              )}

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Short Summary
                </label>
                <textarea
                  aria-label="Short Summary"
                  rows={2}
                  className={inputCls}
                  value={form.summary}
                  onChange={(e) =>
                    setForm({ ...form, summary: e.target.value })
                  }
                  placeholder="1-2 sentences shown on the card..."
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Full Details
                </label>
                <textarea
                  aria-label="Full Details"
                  rows={6}
                  className={inputCls}
                  value={form.body}
                  onChange={(e) => setForm({ ...form, body: e.target.value })}
                  placeholder="Eligibility, how to participate, what changed, key findings..."
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Link (optional)
                </label>
                <input
                  aria-label="Link (optional)"
                  type="url"
                  className={inputCls}
                  value={form.externalUrl}
                  onChange={(e) =>
                    setForm({ ...form, externalUrl: e.target.value })
                  }
                  placeholder="https://..."
                />
              </div>

              <label className="block space-y-1 font-semibold text-slate-700 dark:text-slate-300">
                <span>PDF attachment (optional, up to 12 MB)</span>
                <input
                  ref={attachmentInput}
                  type="file"
                  accept=".pdf,application/pdf"
                  className={inputCls}
                  disabled={isSubmitting}
                  onChange={(e) => {
                    const file = e.target.files?.[0] ?? null;
                    setAttachmentFile(file);
                    uploadedAttachment.current = null;
                    setCreateError('');
                  }}
                />
              </label>
              {attachmentFile && (
                <button
                  type="button"
                  disabled={isSubmitting}
                  className="font-semibold underline"
                  onClick={() => {
                    if (attachmentInput.current)
                      attachmentInput.current.value = '';
                    setAttachmentFile(null);
                    uploadedAttachment.current = null;
                    setCreateError('');
                  }}
                >
                  Remove PDF
                </button>
              )}
              {createError && (
                <p role="alert" className="text-red-700 dark:text-red-300">
                  {createError}
                </p>
              )}

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={closeAddModal}
                  className="px-3 py-1.5 text-xs text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 bg-[#002D72] hover:bg-blue-900 dark:bg-blue-600 dark:hover:bg-blue-500 disabled:bg-slate-300 dark:disabled:bg-slate-700 text-white rounded-lg font-semibold transition"
                >
                  {isSubmitting ? 'Publishing...' : 'Publish Update'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {canEdit && pendingDelete && (
        <div
          onClick={() => setPendingDelete(null)}
          className="fixed inset-0 bg-slate-900/60 dark:bg-black/70 backdrop-blur-2xs z-[60] flex items-center justify-center p-4 cursor-pointer"
        >
          <div
            ref={deleteDialogRef}
            role="dialog"
            aria-modal="true"
            aria-label="Delete update confirmation"
            tabIndex={-1}
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 max-w-sm w-full p-5 space-y-4 animate-in fade-in zoom-in-95 cursor-default outline-none"
          >
            <div className="space-y-1.5">
              <h3 className="font-semibold text-slate-900 dark:text-white">
                Delete this update?
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                "{pendingDelete.title}" will be removed for all care partners.
                This can't be undone.
              </p>
            </div>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                className="px-4 py-2 text-sm text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 font-medium transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDelete(pendingDelete)}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 dark:bg-red-600 dark:hover:bg-red-500 text-white rounded-lg text-sm font-semibold transition cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
