# FTD UI/UX audit — final report

> Historical audit record: completion statements below apply to the earlier audit scope. The current sequential re-audit remains in progress; see [current coverage](../section-audit-2026-12-14/COVERAGE.md).

## Outcome

The isolated application was audited and refined across all **12 discovered route families**, **three authenticated roles plus public access**, and **30 enumerated workflow groups**. **15 grouped UI findings were implemented and verified: 7 P1 and 8 P2; no P0 was observed.** No known actionable high-priority finding remains in the tested scope.

The initial interface already had a strong clinical identity, helpful privacy guidance and substantial functionality. The main weaknesses were narrow-screen navigation collisions, inaccessible or unnamed interactions, transient error feedback, low contextual contrast and dense staff/admin workflows. The changes preserve the existing Hopkins navy, serif headings, content, roles, authentication and APIs while improving reflow, keyboard use, forms and recovery.

This report closes the defined local audit matrix. It does not certify every theoretical input/device combination, WCAG compliance, physical-device behavior or real-world performance. Unavailable release checks are explicitly listed below.

## Coverage and accounting

| Measure                              | Verified scope                                                                                                                     |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| Discovered / rendered route families | 12 / 12; invitation registration is one family; discussion/guide query details are additional states                               |
| Repeated role/route combinations     | 21: 3 public, 5 care partner, 6 clinician, 7 system admin                                                                          |
| Workflow groups                      | 30; exact steps and evidence in PAGE_INVENTORY                                                                                     |
| Engines                              | Chromium, Firefox and Linux WebKit                                                                                                 |
| Viewport matrix per engine           | 21 role/routes × 10 sizes = 210 measurements; 21 axe scans; 84 PNGs                                                                |
| All three engine sweeps              | 630 viewport measurements and 63 axe scans                                                                                         |
| Actual Chromium tab zoom             | 125%, 150%, 200% on all 21 combinations: 63 measurements and 21 scans                                                              |
| Root text resizing                   | 35 combinations through 200%; separate from native zoom                                                                            |
| Additional workflow states           | Registration, reset, forms, dialogs, staff/admin mutations, failures/retry, dark mode and accessibility checks recorded separately |

Exact sizes: **1920×1080, 1440×900, 1366×768, 1280×720, 1024×768, 768×1024, 430×932, 390×844, 360×800 and 320×568**. Full-page route screenshots exist at 1440, 768, 390 and 320 widths. Other sizes are measured checks. Native zoom uses a 1280×720 browser viewport, not CSS transforms or text-size simulation.

All tests used the actual React/Express app with a development-only PGlite database, migrations and synthetic fixtures. Normal sign-in and role permissions were preserved. Real PostgreSQL backend/integration coverage runs in GitHub CI. No production credentials, data, SMTP or deployment access was required.

## Findings and implemented improvements

MASTER_CHECKLIST contains the acceptance criteria and evidence for each issue.

| Severity | Resolved groups | Impact                                                                                                                                                                                                                      |
| -------- | --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P0       | 0 observed      | No critical issue found in this audit                                                                                                                                                                                       |
| P1       | 7               | Header collision; popover reflow/focus; repeated keyboard navigation; pointer-only update details; false-empty service failures; disappearing guide/PDF errors; unnamed reply-edit field                                    |
| P2       | 8               | Navigation semantics; readable/named forms and actions; calendar date semantics; reduced motion/loading; admin hierarchy; contextual contrast; moderation queue reach; submission/session announcements and timeout clarity |

Responsive changes wrap shared navigation and bound popovers/dialogs to the viewport. Compact staff labels fit narrow screens. Entry text is at least 16px. The mobile moderation list stays within a bounded scroll area so selecting a submission does not leave its editor far below a long queue. Enlarged text and real browser zoom reflow without recorded document overflow or header collisions.

Accessibility improvements include a skip link that actually focuses the named main region, consistent focus outlines and scroll clearance, native selection buttons, current/pressed navigation state, full calendar date/event-count names, contained/restored dialog focus, explicit account-menu close, reduced-motion support, readable contrast and named reply editing. Failed question saves use an alert; session expiry uses status feedback. Timeout actions are at least 44px and the warning explains that unsent changes will be cleared.

Usability improvements retain errors beside the task until retry or replacement. Event/update failures no longer appear as successful empty results. Guide extraction/save failures remain visible inside both dialog variants, with draft retention on save failure. Admin overview separates counts, configuration and expandable technical details. The existing design system and product architecture remain intact.

## Functional validation

The 30 workflow groups cover authentication, registration/reset, account/preferences, feed/search/composition, pending-question edits/withdrawal, helpful/reply interactions, staff moderation/closure, knowledge/PDF lifecycles, groups/members/invitations, activity, resources/research attachments, calendar and admin controls.

Notable acceptance checks:

- PDF guide: invalid document → persistent alert → replacement extraction → injected save 503 → retained draft → successful retry/approval → protected HTTP 200 `%PDF-` download → deletion.
- Replies: root/nested creation, pending edit/save/cancel, staff publication and confirmed removal. Latest edit-state accessibility scan is clear.
- Admin Data: create a unique synthetic row; preview/reason/exact table confirmation; wrong-password rejection; correct-password deletion and cleanup. Typed admin action preview/commit also passed. Read-only care preview rejected a write before a POST reached the network.
- Preferences: failed load/retry; optional emails off; required alerts retained; failed save/retry; persisted reopen; defaults restored.
- Input extremes: age 0/130 accepted, -1/131/fraction/empty rejected; password 7/8/128/129 boundaries; 255-character question and 12,000-character unbroken body; failed submission retains both, then retry succeeds.
- Authentication: successful normal password change/new login/restoration; local one-use reset/login and reuse rejection; inactivity warning/focus/stay/draft retention/expiry; missing and 401 sessions return to sign-in.
- Resource/research PDF: invalid/replaced/removed attachment, create failure/retry without duplicate upload, protected download and deletion. Event, text guide, moderation and member movement/restoration also passed through normal UI.

Contact links were inspected without placing calls. Real email delivery was not attempted. Admin coverage uses representative action/data families, not every destructive operation available in the generic console.

## Quality assessment

Scores are design judgments grounded in the observed interface, not standardized usability-study or certification results. The aspirational 9/10 target is not claimed without stronger user/device evidence.

| Category                 | Initial |   Final | Rationale / deduction                                                       |
| ------------------------ | ------: | ------: | --------------------------------------------------------------------------- |
| Visual design            |       8 |       8 | Strong identity retained; no unsupported wholesale redesign                 |
| Typography               |       8 |     8.5 | Readable entry text and contextual contrast                                 |
| Visual hierarchy         |       7 |       8 | Admin counts/configuration clarified; dense expert workflows remain         |
| Layout and spacing       |       7 |     8.5 | Shared reflow, contained overlays and bounded queue                         |
| Desktop experience       |       8 |     8.5 | Stable layout with better keyboard feedback                                 |
| Laptop experience        |       7 |     8.5 | Text-size and native-zoom checks clear                                      |
| Tablet experience        |       7 |     8.5 | Reflow/dialog and workflow checks; no physical-device confirmation          |
| Mobile experience        |       6 |     8.5 | Header/popovers/forms improved; physical keyboards untested                 |
| Responsive behavior      |       6 |     8.5 | Ten sizes, three engines and actual zoom; hardware caveat                   |
| Navigation               |       7 |     8.5 | Current state, native controls, compact labels and skip link                |
| Information architecture |       7 |       8 | Existing architecture retained; scannable admin overview                    |
| Workflow usability       |       7 |     8.5 | Completed representative mutations/recovery; no moderated user study        |
| Accessibility            |       6 |       8 | Keyboard/semantics/contrast verified; real screen-reader output unavailable |
| Form usability           |       7 |     8.5 | Names, boundaries, draft retention and recoverable failures                 |
| Design consistency       |       7 |     8.5 | Shared focus/reflow foundations and contextual adjustments                  |
| Interaction design       |       7 |     8.5 | Focus, close, retry and native selections                                   |
| Error handling           |       5 |     8.5 | Persistent truthful errors and successful retry sequences                   |
| Performance              | Unrated | Unrated | No comparable production/lab baseline or field telemetry                    |
| Perceived quality        |       7 |     8.5 | Better staff/admin hierarchy and reliable feedback                          |
| Overall UX               |       7 |     8.5 | Broad local evidence; external user/device validation still needed          |

## Tests and performance evidence

Local gates passed: **117 frontend tests in 33 files, 4 release-packaging tests, 8 separate slow-loading App tests, TypeScript, ESLint, formatting, and frontend/backend builds**. Added regressions cover content failure/retry and keyboard details, PDF error persistence/draft retention and both guide-dialog variants. Existing session, notification, race and topic tests remain intact.

Final browser sweeps record no tested overflow, header collision/offscreen control, broken image, page exception or axe violation. Targeted workflow findings were fixed and rescanned. Historical scans with findings remain distinguishable in SCREENSHOT_INDEX; they are not silently counted as clean.

PR #23 and #24 passed CI with PostgreSQL 16/18, backend/integration and Docker checks before merging. The completion PR is gated by the same CI.

The current production build main entry is approximately **337.50 kB / 95.55 kB gzip**. Code splitting and loading regressions remain covered. Browser audit tooling is a development dependency and is not added to the runtime bundle. No performance speedup, field Core Web Vitals improvement or before/after load benchmark is claimed. Optimizing without a measured bottleneck would not justify changing existing behavior.

## Before/after evidence

Evidence stays outside production assets at `/workspace/work/ui-audit/evidence/`; SCREENSHOT_INDEX lists the canonical runs. Useful comparisons:

- `before/care-feed-320.png` → `completion-final/care-feed-320.png`: header and compact navigation.
- `before/admin-admin-390.png` → `completion-final/admin-admin-390.png`: readable counts/configuration overview.
- `workflows-final`, `last-checks`, `clearance-check`: popovers, focus, queue bounds and contrast follow-ups.
- `pdf`, `replies`, `session`, `completion-states`, `attachments`, `post-lifecycle`: deeper recovery/mutation states.

The original care feed was initially empty; one guide baseline saw a transient service-restart 502. Data-count differences reflect synthetic fixtures, not design effects. Some findings have source/test evidence without pre-edit state screenshots. Individual images and contact sheets were visually reviewed; full-resolution inspection was selective, not a claim of pixel-by-pixel certification of every long screenshot.

## Remaining blockers and deployment

There are **no open actionable local P0/P1 findings**. Three external validation groups remain explicitly blocked:

1. Actual assistive-technology sessions: no human screen-reader user or native VoiceOver/NVDA/TalkBack setup was available. Axe and keyboard checks do not certify spoken output.
2. Physical devices/OS: no iOS/Android hardware, native mobile keyboard or Windows high-contrast session. Linux engines and touch emulation do not prove those platforms.
3. Production-only services/data: SMTP delivery, deployed/field performance and real traffic telemetry are unavailable. No production access was requested to fill those gaps.

The defined local audit, fixes and final regression review are complete. Delivery is gated by PostgreSQL 16/18 CI before merge. Recommended release follow-ups are the three external checks above, then normal deployment through the existing process. No new migration is required by these audit refinements. Do not copy the isolated database, test credentials, uploads, browser profiles, screenshots or environment files into production. No production deployment was authorized or performed.

## Delivery and modified files

Previously merged: [PR #23](https://github.com/IsmayilAbdullazada/FTD/pull/23) and [PR #24](https://github.com/IsmayilAbdullazada/FTD/pull/24). Completion delivery: [PR #25](https://github.com/IsmayilAbdullazada/FTD/pull/25). It consolidates the final semantics/timeout/contrast corrections, reusable browser selection and coherent final audit documents. Its live checks and merge record are available on the PR. Unrelated upstream notification, research/resource, topic, polling and mutation-guard changes were preserved.

Audit diff against the integrated upstream base (`3521bd9`):

- `.gitignore`
- `docs/ui-ux-audit/DESIGN_SYSTEM.md`
- `docs/ui-ux-audit/FINAL_REPORT.md`
- `docs/ui-ux-audit/MASTER_CHECKLIST.md`
- `docs/ui-ux-audit/PAGE_INVENTORY.md`
- `docs/ui-ux-audit/PROGRESS.md`
- `docs/ui-ux-audit/RESUME.md`
- `docs/ui-ux-audit/SCREENSHOT_INDEX.md`
- `docs/ui-ux-audit/TEST_RESULTS.md`
- `package-lock.json`
- `package.json`
- `scripts/ui-audit.mjs`
- `src/app/App.test.tsx`
- `src/app/App.tsx`
- `src/app/components/Footer.tsx`
- `src/app/components/Header.tsx`
- `src/app/components/SessionTimeoutModal.tsx`
- `src/features/accessibility/components/FontSizeSelector.tsx`
- `src/features/admin/components/AdminConsole.tsx`
- `src/features/auth/components/AuthScreens.tsx`
- `src/features/auth/components/LoginPanel.tsx`
- `src/features/auth/components/RecoveryPanel.tsx`
- `src/features/auth/components/RegistrationPanel.tsx`
- `src/features/clinician-workspace/components/DashboardHeader.tsx`
- `src/features/clinician-workspace/components/DashboardNavigation.tsx`
- `src/features/community/components/CohortsTab.tsx`
- `src/features/community/components/MembersTab.tsx`
- `src/features/content/components/CalendarPage.tsx`
- `src/features/content/components/ContentPages.test.tsx`
- `src/features/content/components/UpdatesPage.tsx`
- `src/features/discussions/components/DiscussionReplies.tsx`
- `src/features/discussions/components/DiscussionsTab.tsx`
- `src/features/discussions/components/FeedFilters.tsx`
- `src/features/discussions/components/PostComposer.tsx`
- `src/features/knowledge/components/GuideEditor.test.tsx`
- `src/features/knowledge/components/GuideEditor.tsx`
- `src/features/knowledge/components/GuideUploadDialog.test.tsx`
- `src/features/knowledge/components/GuideUploadDialog.tsx`
- `src/features/knowledge/components/TechnicalGuideUploadDialog.tsx`
- `src/features/knowledge/components/guideDialog.types.ts`
- `src/features/knowledge/hooks/useGuideManagement.ts`
- `src/features/moderation/components/AuditLedgerModal.tsx`
- `src/features/moderation/components/PrivateReplyDialog.tsx`
- `src/features/moderation/components/ReviewQueuePanel.tsx`
- `src/index.css`
