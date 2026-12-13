# Test results

## Passed

- Before edits: `npm run typecheck`, `npm run lint`, frontend 28 files / 77 tests.
- After source changes: `npm run verify` passed typecheck, lint, formatting, frontend **29 files / 79 tests**, release packaging **4 tests**. Includes two added failure/retry and keyboard-detail regressions.
- `npm run build`: frontend and backend TypeScript/build passed. Latest recorded output: main JS ~330.49 kB / 93.85 kB gzip, CSS ~124.85 kB / 18.24 kB gzip; admin chunk ~29.95 kB / 8.11 kB gzip. These are build sizes, not Core Web Vitals.
- `npm run test:app-loading`: 8 App tests passed with slow lazy imports.
- `npm run test:ui-audit -- final` against the isolated local instance: **210 viewport measurements** (21 role/routes × 10 sizes) plus **21 axe scans**; exit 0. No document overflow, detected header-button collision/offscreen button, broken image, unhandled page exception or axe violation in those snapshots.
- Workflow sweep: **59 role/state combinations × 4 widths = 236 PNGs**, 59 axe scans and 3 account Escape/focus checks. One newly populated missing-phone contrast finding was corrected; latest targeted members scan passed.
- Extended: invitation created locally with SMTP absent; full details/password/agreement registration succeeded; reject and private-reply dialogs inspected. Private label contrast was fixed and rescanned.
- Extended final: guide-writing form, update/event 503 and retry recovery, five dark care-facing routes; **11 state scans**, zero axe findings. Skip-link activation focused main.
- Functional browser: question submission, event create, event delete, update publish and update delete all passed through actual UI/API (5 outcome screenshots). All synthetic/local.
- Latest targeted checks: account touch close restored focus; queue list <=352px with scrolling; queue/member/overview light/dark scans passed; no 4-width overflow; reduced-motion computed scroll behavior was auto.
- Text resizing: 35 combinations (100/125/130/150/200% × widths 320/390/640/768/1024/1280/1440) ended with no detected header collision/offscreen button or document overflow. This is not native zoom verification.
- `git diff --check` passed. Final source diff leaves backend/auth/authorization/migrations untouched.

## Viewports

Route matrix: 1920×1080, 1440×900, 1366×768, 1280×720, 1024×768, 768×1024, 430×932, 390×844, 360×800, 320×568. Route screenshots saved at 1440/768/390/320; other widths are measured, not screenshot-reviewed. Workflow screenshots use widths 1440/768/390/320 at height 900; extended captures generally use height 844.

## Limits and observations

Chromium only. Automated scans are selected WCAG A/AA rules, not accessibility certification. Full-resolution visual review was selective and supplemented with contact sheets. No production performance measurement, screen reader session, real touch keyboard or native zoom menu was tested.

Backend integration tests were not run: backend is unchanged; those tests require a separate real PostgreSQL service. Local PGlite supports the observed browser journeys but is not a PostgreSQL integration-suite substitute. No production, SMTP or external AI service was contacted.

The original reset-password route snapshot without a valid token was a fallback. Later `reset/` checks seeded a one-use hashed token into the isolated database while the API was stopped, then completed intake → password/agreement → reset → normal login. Token reuse was rejected. No production recovery mechanism was changed.

Further `deep/` browser checks completed text-guide draft/create/edit/approve/delete, moderation publish/private-send/reject, and member reassignment followed by restoration. Nine UI snapshots were captured at four widths (36 PNGs) plus a restoration result. Scans of three snapshots initially reported a partially obscured top action after resizing a scrolled page. The latest scroll-reset targeted checks in `clearance-check/` have no axe findings. Scroll-padding and focus-target clearance are now included in shared CSS. This does not certify every scroll/focus state.

Final authentication errors now expose live alert semantics; the existing invalid-login test asserts that announcement role. COV-01–03 list the remaining deep states.

Intermediate harness failures were corrected: case-sensitive Sign in label, global New Post selector navigating away from dashboard, overly broad deletion selector selecting another synthetic fixture, and axe requiring an explicit browser context. Earlier 502 screenshot occurred during API restart; final route sweep passed. Earlier formatting failures concerned the evolving checklist and were corrected. One App test needed its main landmark query scoped by accessible name once auth gained a semantic main; its authorization assertions remain intact.

## Final administrative and browser checks

A system-admin care-partner preview was opened through the normal reason/account UI; the iframe rendered the selected synthetic care partner’s populated feed while the admin remained signed in. Four-width screenshots and an axe scan passed. The Actions form also correctly required a written reason. Actual administrative commits, reauthentication and preview write-rejection attempts remain outside verified coverage.

Firefox 162 (Playwright build 1586) was downloaded into the external work directory. It failed to launch with “Could not find profile folder” using both the default temporary directory and a workspace temporary directory. No Firefox compatibility result is claimed. WebKit remains untested.

## Integrated and resumed verification

- PR #23: integrated current main; `npm run verify` passed **113 tests / 32 files** and 4 packaging tests; both builds passed. Repeated **210 viewport measurements and 21 axe scans** with exit 0 (`evidence/integrated`). GitHub PostgreSQL 16/18 jobs, backend integration suites and Docker builds passed before merge.
- Follow-up UI-13/14: `npm run verify` passed **117 tests / 33 files** plus 4 packaging tests; both builds passed. Four added unit cases check PDF error persistence/replacement, save failure retaining draft, and errors in both admin/moderator dialogs.
- `evidence/pdf`: 20 PNGs, 5 state scans, all clear; invalid-file error persists after 4.5 seconds, replacement loads, protected PDF returns HTTP 200 with `%PDF-`, injected save 503 keeps the dialog/draft, retry approves and guide deletion succeeds. The original failure was observed as zero dialog alerts after the notice timeout; pre-fix image was not retained.
- `evidence/replies`: 32 PNGs, 8 scans, all clear after naming the edit field. Root reply create/edit/cancel and nested reply create/publish/moderator-remove completed through normal UI. The initial edit-state scan reported a missing label; the corrected rerun has no violation.
- Logs: `/workspace/work/ui-audit/merge-verify.log`, `merge-build.log`, `followup-verify.log`, `followup-build.log`.
