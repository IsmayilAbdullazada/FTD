# Sequential coverage audit

Baseline: main `866c8cf`. This cycle uses one page or workflow as the unit of completion. Earlier results are supporting regression evidence, not automatic passes. Work on the current part finishes its applicable roles, controls, validations, pending/empty/error/success states, keyboard behavior, accessibility and required viewport matrix before the next part begins. No whole-site completion claim is made from a completed part.

| Order | Part                                                                        | Status           |
| ----- | --------------------------------------------------------------------------- | ---------------- |
| 1     | Sign in, role entry, Remember me, policy/navigation entry points            | Verified locally |
| 2     | Forgot/reset password, valid/invalid/expired links and required intake      | Verified locally |
| 3     | Invitation lookup, registration/intake/agreement, invalid/reused invitation | Verified locally |
| 4     | Shared signed-in navigation/account/accessibility controls                  | Pending          |
| 5     | Session lifecycle, expiry, stay signed in, password change                  | Pending          |
| 6     | Feed, search, filters, My Posts, pagination and empty/error states          | Pending          |
| 7     | Composer, submission, draft/error/retry/success                             | Pending          |
| 8     | Discussion details, replies, editing/withdrawal, helpful/close/reopen       | Pending          |
| 9     | Guides, search/filter/pagination/reader and downloads                       | Pending          |
| 10    | Staff guide creation/editing/text/PDF/extraction/publication/deletion       | Pending          |
| 11    | Care Companion search, citations, fallback/drafts/support/focus             | Pending          |
| 12    | Resources/research, sections/search/reader/downloads and staff mutations    | Pending          |
| 13    | Calendar navigation/selection and staff event mutations                     | Pending          |
| 14    | Moderation queue, publication/private/rejection                             | Pending          |
| 15    | Staff Groups/Members, invitation and assignment controls                    | Pending          |
| 16    | Notifications/preferences and activity ledger                               | Pending          |
| 17    | Admin Overview/Data/current-query and guarded row mutations                 | Pending          |
| 18    | Admin Actions/Preview/Diagnostics/Audit log and protected operations        | Pending          |
| 19    | Cross-part integration and final regression review                          | Pending          |

For each part, test the ten required sizes (1920×1080, 1440×900, 1366×768, 1280×720, 1024×768, 768×1024, 430×932, 390×844, 360×800, 320×568), supplemental landscape, light/dark, applicable text scaling, keyboard/zoom and three available desktop browser engines. Mark unsupported hardware/AT/external-service checks explicitly unverified. A part can close its local implementation work with documented external limitations; that does not mark those external checks as passing.

## Part 1 — locally verified

Controls: identifier, password, show/hide, Remember me, submit, theme, forgot password, invitation entry and Community Guidelines. States: blank/default, native missing-field validation, entered credentials, pending disabled submit, invalid credentials, 503, failed network, retry, authenticated/reload. Roles: care partner, clinician, admin; email and seeded Clinic Patient ID entry; session/persistent cookies. Recovery and registration internals belong to parts 2/3; only their sign-in entry links are covered here.

Finding LOGIN-01: Sign in receives keyboard focus but `focus:outline-none` removes the shared outline and no ring replaces it. The before browser check confirms `:focus-visible` with outline style none and the same ordinary shadow. Acceptance: visible focus differs from unfocused appearance in both themes, every tested viewport and all three engines; Enter still submits once and normal login/cookies are preserved.

Evidence/runners: `scripts/ui-signin-audit.mjs`; `/workspace/work/section-audit-2026-12-14`. Part 1 is locally verified: LOGIN-01 focus, LOGIN-02 dark hover contrast and LOGIN-03 narrow large-text policy labels are fixed. All three engine matrices, touch/zoom checks, visual review, production build and aggregate source gates passed. See PART_01_SIGN_IN.md. Part 2 is also verified locally; see PART_02_RECOVERY.md. Parts 1–3 are now locally verified; the next part is shared signed-in navigation/account/accessibility controls.

## Part 2 — locally verified

Forgot-password requests, link checks/retries, password reset, required intake, agreement and navigation are verified. Six findings are fixed: stale re-entry step, missing status semantics, missing transient-link retry, ignored same-tab links, stale asynchronous operations and stale confirmations/instructions. Three-engine core and repeated-request matrices passed across all 12 sizes/configurations, as did touch, native zoom, real isolated one-use resets and the sign-in regression. Final source gates and production build passed. See PART_02_RECOVERY.md for precise coverage, evidence and external limitations. Parts 4–19 remain pending.

## Part 3 — locally verified

Invitation lookup, care-partner registration/intake/agreement and account bootstrap are verified. Eight findings are fixed: Enter lookup, dark hover contrast, narrow word wrapping, invitation identity/replacement, stale lookup operations, pending creation/lifecycle/deadline handling, inline validation/policy reachability and successful-authentication landing position. Complete workflow and final landing matrices each cover 72 browser cases; 12 registration touch cases, six native zoom cases, five real API cases and 28 sign-in regression checks pass. Recovery’s two additional findings also pass a fresh 72-case follow-up plus touch/zoom and real resets. Source gates and production builds pass. See PART_03_REGISTRATION.md and the follow-up in PART_02_RECOVERY.md. Next: part 4; parts 4–19 are not yet accepted.
