# Audit handoff and reproducibility

> Historical audit record: completion statements below apply to the earlier audit scope. The current sequential re-audit remains in progress; see [current coverage](../section-audit-2026-12-14/COVERAGE.md).

The defined local audit is complete. Read FINAL_REPORT for scope, PAGE_INVENTORY for the 12 routes/30 workflows, MASTER_CHECKLIST for 15 resolved findings and three external blockers, and SCREENSHOT_INDEX for evidence. Do not restart the completed audit merely because historical directories contain superseded findings.

## Current repository and delivery

Repository: `/workspace/FTD`. Completion branch: `feat/audit-completion`, based on merged PR #24 (`2d57e6081f44752451edf78a9fe278b15a064fd2`). PR #23 and #24 are already merged with PostgreSQL 16/18 CI passing. Completion delivery is [PR #25](https://github.com/IsmayilAbdullazada/FTD/pull/25); its CI and merge record are the source of truth. Inspect Git/PR state before resuming a delivery interrupted during CI; only merge after green checks.

## Local environment

External root: `/workspace/work/ui-audit/`. Credentials, synthetic DB, uploads, browser profiles, scripts, logs and screenshots are outside Git. Never print or commit `local.env`, `accounts.json` or reset/password fixtures. Stop the API before any direct PGlite fixture script; two processes must never open its data directory concurrently. No production credentials are needed or permitted for this workflow.

Frontend: `npm run dev:frontend -- --host 0.0.0.0` from repo, port 5173. API: `node --env-file=/workspace/work/ui-audit/local.env --import tsx src/server.ts` from `app`, port 3000. The local environment enables development PGlite and opt-in admin console only. Use normal login; credentials are read by the audit harness from the external file.

## Repeat relevant gates

```sh
npm run verify
npm run build
npm run test:app-loading
AUDIT_ACCOUNTS_FILE=/workspace/work/ui-audit/accounts.json \
AUDIT_OUTPUT_DIR=/workspace/work/ui-audit/evidence \
AUDIT_CHROMIUM_PATH=/usr/bin/chromium \
npm run test:ui-audit -- repeated
```

On a fresh machine, `npm ci`, install a supported Playwright browser or point AUDIT_CHROMIUM_PATH at Chromium. The external account-file shape is `{accounts:[{role:"care",email:...},{role:"clinician",email:...},{role:"admin",email:...}],password:...}` using a shared random **local-only** password. `AUDIT_BASE_URL` can target another isolated instance. `AUDIT_BROWSER` accepts `chromium` (default), `firefox` or `webkit`. The harness writes PNG/JSON evidence and exits nonzero on recorded failures.

The retained environment needs external XDG config/cache directories and test-renderer sandbox overrides for Firefox; WebKit uses unpacked user-local libraries and a local wrapper preserving their LD path. Exact successful external scripts are `firefox.mjs`, `webkit.mjs` and `native-zoom.mjs`. These test-browser workarounds are not app security changes. Prefer a normally supported browser host on another machine instead of reproducing host restrictions.

Targeted scripts in the same external root cover guide/replies, admin safeguards, session, boundaries/preferences, password success/restoration, attachments and post lifecycle. They modify only synthetic fixtures. Inspect each before reuse; a failed script can leave harmless local synthetic records. Passwords and one-use tokens must stay external, and normal UI restoration should be preferred after successful change tests.

## Remaining release checks

Only external validation remains: actual screen-reader sessions with users; physical iOS/Android/native keyboards and Windows high contrast; configured mail delivery and deployed/field performance telemetry. These require hardware/services unavailable in this task. There is no open actionable local high-priority finding and no production deployment has been performed. Deploy only through the normal release process and exclude all local audit fixtures/assets.
