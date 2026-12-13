# Page, state and workflow inventory

The application is a React SPA. Source inventory: `src/app/lib/appLocation.ts`, `useAppViewState.ts`, `App.tsx`, feature entry points, and their dialogs/hooks. There are **12 route families**: 11 accepted `tab` values plus invitation registration. Discussion and guide details also use `post` and `resource` query parameters. All 12 families were rendered locally; a family is not a count of every possible data-dependent screen.

| Route family     | Access               | Coverage                                                                                                                |
| ---------------- | -------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| login            | Public               | Normal authentication for all three roles, validation, expired-session return                                           |
| forgot-password  | Public               | Request form and recovery UI; real mail delivery unavailable                                                            |
| reset-password   | Public               | Valid local one-use token: intake, password, agreement, reset, login and reuse rejection                                |
| invitation token | Public               | Local clinician invitation, details, password/agreement and registration success                                        |
| feed             | All roles            | Search, filters, pagination, populated/empty states, discussion details and replies                                     |
| compose          | All roles            | Normal and long input, submit, persistent 503 failure, preserved draft and successful retry                             |
| knowledge        | All roles            | Search/list/detail; staff draft/text/PDF ingestion, edit, approval, retry and deletion                                  |
| updates          | All roles            | Resources and Research Participation sections, details, staff publication/deletion, protected PDF attachments and retry |
| calendar         | All roles            | Full-date selection, event detail, staff create/delete, load failure/retry                                              |
| moderation       | Clinician/admin      | Queue, discussions, guides, groups, members, invite, activity and local moderation actions                              |
| audit            | Clinician/admin      | Workspace activity ledger; destination opens a modal                                                                    |
| admin            | System admin, opt-in | Overview, Data, Actions, Preview, Diagnostics and Audit log; representative mutations and safeguards                    |

The repeated route matrix has **21 role/route combinations**: 3 public + 5 care + 6 clinician + 7 admin. Registration, valid reset, audit modal and deeper dynamic states are additional workflow captures. The generic reset route snapshot is its invalid/missing-token fallback, not proof of the valid-token flow.

## Enumerated workflow groups

These **30 groups** are an explicit audit accounting unit. Multiple steps/roles/states can belong to one group. “Verified” means the described local sequence passed; it does not imply every possible input, error or permission combination was exercised.

| ID  | Journey and verified scope                                                                                                    | Evidence directory                                           |
| --- | ----------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| W01 | Sign in and navigate as care partner, clinician and admin                                                                     | completion-final, workflows-final                            |
| W02 | Invitation registration: details, agreement, password and success                                                             | extended                                                     |
| W03 | Recovery request UI; valid local token reset/login; reject reused token                                                       | reset                                                        |
| W04 | Account menu, theme, text size, close/Escape and focus restoration                                                            | workflows-final, last-checks, reflow.json                    |
| W05 | Change-password mismatch/current-password rejection, successful change, new login and restoration                             | completion-states, password-success                          |
| W06 | Clinic contact menu opens and closes; links inspected, no actual call placed                                                  | workflows-final                                              |
| W07 | Notifications inbox and destination controls; read/destination behavior also covered by regression tests                      | role-notification, workflows-final; NotificationsModal tests |
| W08 | Notification preferences load failure/retry, off/defaults, save failure/retry and persisted reopen; required alerts retained  | completion-states                                            |
| W09 | Feed search, filters, pagination and empty search reset                                                                       | workflows-final                                              |
| W10 | Question submission, 255-character title/12,000-character unbroken body, failed save and successful retry                     | completion-states                                            |
| W11 | Own pending question editing and withdrawal with confirmation                                                                 | post-lifecycle                                               |
| W12 | Published discussion details, helpful toggle and restoration                                                                  | post-lifecycle, workflows-final                              |
| W13 | Root/nested replies, own pending edit/save/cancel                                                                             | replies                                                      |
| W14 | Staff queue publication, rejection and private send                                                                           | deep                                                         |
| W15 | Staff close/reopen discussion, preserving readable content                                                                    | post-lifecycle                                               |
| W16 | Nested reply publication and staff removal with confirmation                                                                  | replies                                                      |
| W17 | Knowledge browsing, search and guide detail                                                                                   | workflows-final                                              |
| W18 | Text guide draft, edit, approve and delete                                                                                    | deep                                                         |
| W19 | PDF extraction failure/replacement, draft retention on save error, retry, protected download, approve/delete                  | pdf                                                          |
| W20 | Groups view and local group creation                                                                                          | workflows-final, admin-actions                               |
| W21 | Members view, contact links, reassignment and restoration                                                                     | deep, last-checks                                            |
| W22 | Staff invitation creation and validation                                                                                      | extended, input-bounds                                       |
| W23 | Activity ledger and detail visibility                                                                                         | workflows-final                                              |
| W24 | Resource/research publication and deletion; invalid/replacement/remove PDF, cached-upload retry and protected download        | functional, attachments                                      |
| W25 | Calendar date selection, event create/delete and load failure/retry                                                           | functional, extended-final                                   |
| W26 | Admin overview, Diagnostics and Audit log                                                                                     | workflows-final, last-checks                                 |
| W27 | Admin Data create/delete: reason, exact table confirmation, wrong-password rejection and successful reauthentication          | admin-mutation                                               |
| W28 | Typed admin action preview/commit with reason and exact table confirmation                                                    | admin-actions                                                |
| W29 | Populated care-partner preview and write rejection before network                                                             | admin-preview, preview-guard                                 |
| W30 | Inactivity warning, contained keyboard focus, stay/draft retention, expiry clears draft, missing/401 sessions return to login | session                                                      |

Additional shared checks: dark appearance on five care routes and admin overview, reduced motion, skip link actually focusing main, named controls, mobile dialog scroll, moderation queue bounds, date/count labels, age and password boundaries, root text resizing and native browser zoom. Details and caveats are in TEST_RESULTS and MASTER_CHECKLIST.
