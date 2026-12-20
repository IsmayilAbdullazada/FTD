# Sequential coverage audit

Baseline: main `866c8cf`. Parts 1–3 used exhaustive matrices. The user subsequently revised the scope to prioritize practical workflow problems: lost work, broken actions, confusing errors, poor feedback and dead ends. Use representative phone, tablet and laptop views, retain basic readability/keyboard checks, and expand coverage when a reproduced bug warrants it. Do not repeat an exhaustive viewport/accessibility grid as a prerequisite for moving through the remaining workflows.

| Order | Part                                                                        | Status               |
| ----- | --------------------------------------------------------------------------- | -------------------- |
| 1     | Sign in, role entry, Remember me, policy/navigation entry points            | Verified locally     |
| 2     | Forgot/reset password, valid/invalid/expired links and required intake      | Verified locally     |
| 3     | Invitation lookup, registration/intake/agreement, invalid/reused invitation | Verified locally     |
| 4     | Shared signed-in navigation/account/accessibility controls                  | Verified practically |
| 5     | Session lifecycle, expiry, stay signed in, password change                  | In progress          |
| 6     | Feed, search, filters, My Posts, pagination and empty/error states          | Pending              |
| 7     | Composer, submission, draft/error/retry/success                             | Pending              |
| 8     | Discussion details, replies, editing/withdrawal, helpful/close/reopen       | Pending              |
| 9     | Guides, search/filter/pagination/reader and downloads                       | Pending              |
| 10    | Staff guide creation/editing/text/PDF/extraction/publication/deletion       | Pending              |
| 11    | Care Companion search, citations, fallback/drafts/support/focus             | Pending              |
| 12    | Resources/research, sections/search/reader/downloads and staff mutations    | Pending              |
| 13    | Calendar navigation/selection and staff event mutations                     | Pending              |
| 14    | Moderation queue, publication/private/rejection                             | Pending              |
| 15    | Staff Groups/Members, invitation and assignment controls                    | Pending              |
| 16    | Notifications/preferences and activity ledger                               | Pending              |
| 17    | Admin Overview/Data/current-query and guarded row mutations                 | Pending              |
| 18    | Admin Actions/Preview/Diagnostics/Audit log and protected operations        | Pending              |
| 19    | Cross-part integration and final regression review                          | Pending              |

Current acceptance follows the revised practical scope. Historical exhaustive results remain evidence for the earlier parts; they are not requirements to rerun. Keep deferred findings and unsupported checks explicit. No completed part establishes whole-site completion.

## Part 1 — locally verified

Controls: identifier, password, show/hide, Remember me, submit, theme, forgot password, invitation entry and Community Guidelines. States: blank/default, native missing-field validation, entered credentials, pending disabled submit, invalid credentials, 503, failed network, retry, authenticated/reload. Roles: care partner, clinician, admin; email and seeded Clinic Patient ID entry; session/persistent cookies. Recovery and registration internals belong to parts 2/3; only their sign-in entry links are covered here.

Finding LOGIN-01: Sign in receives keyboard focus but `focus:outline-none` removes the shared outline and no ring replaces it. The before browser check confirms `:focus-visible` with outline style none and the same ordinary shadow. Acceptance: visible focus differs from unfocused appearance in both themes, every tested viewport and all three engines; Enter still submits once and normal login/cookies are preserved.

Evidence/runners: `scripts/ui-signin-audit.mjs`; `/workspace/work/section-audit-2026-12-14`. Part 1 is locally verified: LOGIN-01 focus, LOGIN-02 dark hover contrast and LOGIN-03 narrow large-text policy labels are fixed. All three engine matrices, touch/zoom checks, visual review, production build and aggregate source gates passed. See PART_01_SIGN_IN.md. Part 2 is also verified locally; see PART_02_RECOVERY.md. Parts 1–3 are now locally verified; the next part is shared signed-in navigation/account/accessibility controls.

## Part 2 — locally verified

Forgot-password requests, link checks/retries, password reset, required intake, agreement and navigation are verified. Six findings are fixed: stale re-entry step, missing status semantics, missing transient-link retry, ignored same-tab links, stale asynchronous operations and stale confirmations/instructions. Three-engine core and repeated-request matrices passed across all 12 sizes/configurations, as did touch, native zoom, real isolated one-use resets and the sign-in regression. Final source gates and production build passed. See PART_02_RECOVERY.md for precise coverage, evidence and external limitations. Parts 4–19 remain pending.

## Part 3 — locally verified

Invitation lookup, care-partner registration/intake/agreement and account bootstrap are verified. Eight findings are fixed: Enter lookup, dark hover contrast, narrow word wrapping, invitation identity/replacement, stale lookup operations, pending creation/lifecycle/deadline handling, inline validation/policy reachability and successful-authentication landing position. Complete workflow and final landing matrices each cover 72 browser cases; 12 registration touch cases, six native zoom cases, five real API cases and 28 sign-in regression checks pass. Recovery’s two additional findings also pass a fresh 72-case follow-up plus touch/zoom and real resets. Source gates and production builds pass. See PART_03_REGISTRATION.md and the follow-up in PART_02_RECOVERY.md. Next: part 4; parts 4–19 are not yet accepted.

## Part 4 — practical verification complete

Eleven shared-navigation fixes are implemented, with final touch/zoom/real API verification and source gates passing. One strict account/avatar name-matching warning is deferred under the revised scope; the exhaustive matrix is not claimed as complete. See PART_04_NAVIGATION.md. Next: sessions/password changes and practical discussion/draft workflows.
