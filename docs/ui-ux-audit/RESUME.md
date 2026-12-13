# Resume

## Workspace

Repository `/workspace/FTD`; PR #23 merged into main at 358a51a; current branch is feat/ui-ux-audit-followup. No production deployment. Dependencies installed with Node 24. Work/config/database/screenshots under `/workspace/work/ui-audit/`. Do not read or print the random local credentials into reports.

Actual app: React 19/Vite/Tailwind, Express/TypeScript, development-only PGlite. Fresh isolated DB migrated through 018. Normal cookie login for care, clinician and system-admin roles. Admin feature flag enabled only in external local configuration. No auth bypass added. Synthetic content and a newly registered synthetic care partner exist only in local DB. No SMTP relay configured.

## Run

```sh
cd /workspace/FTD/app
node --env-file=/workspace/work/ui-audit/local.env --import tsx src/server.ts
# Another terminal:
cd /workspace/FTD
npm run dev:frontend
```

API 3000, Vite 5173. Do not open the PGlite data directory from two live processes; stop the API before seed scripts. Initial fixtures/scripts are under `/workspace/work/ui-audit/`. Old temporary files elsewhere in the workspace are not part of this audit.

## Check

```sh
cd /workspace/FTD
npm run verify
npm run build
npm run test:app-loading
AUDIT_ACCOUNTS_FILE=/workspace/work/ui-audit/accounts.json \
AUDIT_OUTPUT_DIR=/workspace/work/ui-audit/evidence \
AUDIT_CHROMIUM_PATH=/usr/bin/chromium \
npm run test:ui-audit -- resumed
```

For a fresh machine: `npm ci`, install Chromium through Playwright or point AUDIT_CHROMIUM_PATH to an existing browser. Account file is external JSON `{accounts:[{role:"care",email:...},{role:"clinician",email:...},{role:"admin",email:...}],password:...}`. Use normal local accounts with a common random test-only password; never production accounts. `test:ui-audit` writes screenshots/results outside tracked assets and exits nonzero on findings.

## State and exact next task

Read MASTER_CHECKLIST and TEST_RESULTS. Shared responsive/accessibility/recovery improvements are implemented. Final targeted verification updates are recorded there. COV-01 is next: finish admin typed action commits/reauthentication and preview write rejection through normal UI with fresh synthetic records. PDF ingestion/save failure/retry/approve/delete and root/nested reply edit/cancel/publish/remove are now complete (see pdf/replies evidence). Text-guide create/edit/approval/delete, moderation publish/reject/private-send, member movement/restoration and valid reset intake/password/login/reuse rejection are now completed in deep/reset evidence. Then COV-02 timeout/input extremes and COV-03 cross-browser/device/AT coverage. No claim of a complete exhaustive website audit.

Do not repeat the completed route sweep unless code changes affect it. Preserve all unrelated edits. Changed files are listed in FINAL_REPORT. Screenshot index distinguishes superseded scans from final evidence. Test harness failures (wrong accessible label, global vs main New Post, wrong deletion selector, missing explicit context for axe) were corrected; successful reruns are the reported results.

Latest: admin care-partner preview and action reason validation passed (`evidence/admin-preview`). Firefox installed under external `browsers/` but could not launch (“Could not find profile folder” with two temp paths); do not mark Firefox audited. WebKit untested. All source changes pass build and 79 frontend tests; final lint/format and diff checks pass. Browser evidence remains external; repository worktree is attached to the chat.

Resumed delivery: PR #23 merged with passing PostgreSQL 16/18 CI. UI-13/14 follow-up changes are on feat/ui-ux-audit-followup, with local verify/build passing (117 frontend tests + 4 packaging). Inspect current Git status before continuing or publishing. Evidence is under `/workspace/work/ui-audit/evidence/{integrated,pdf,replies}`; newest unit file is GuideEditor.test.tsx. No local credentials or uploaded test PDFs are tracked.
