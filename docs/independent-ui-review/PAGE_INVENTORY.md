# Independent page and workflow inventory

The current source defines a care-partner community with condition/group-scoped discussions, clinician moderation, educational guides, resources/research, calendar and opt-in administration. React 19, Vite and Tailwind 4 render an Express/TypeScript application backed by PostgreSQL; the isolated development instance explicitly uses PGlite. Normal cookie sign-in and all three roles are preserved.

`src/app/lib/appLocation.ts` accepts eleven `tab` values. Invitation tokens add a registration family, giving **12 route families**. `post` and `resource` select additional detail states. Source inventory includes App rendering branches, controller/view state, feature components, dialogs and API adapters; discovery did not rely only on navigation links.

| Route family            | Access                | Fresh browser coverage                                                                                    |
| ----------------------- | --------------------- | --------------------------------------------------------------------------------------------------------- |
| login                   | Public                | Normal sign-in for care/clinician/admin; error/session return                                             |
| forgot-password         | Public                | Request form at ten sizes; delivery requires unavailable SMTP                                             |
| reset-password          | Public token          | Missing-token fallback plus freshly seeded local one-use token, password reset, login and reuse rejection |
| invitation registration | Public token          | New local staff invitation; demographic fields, password/agreement and successful registration            |
| feed                    | All roles             | Populated cards, long headline, search/filters/empty, details and replies                                 |
| compose                 | All roles             | Question/topic/body/group, submission failure/retry, preserved long draft and success                     |
| knowledge               | All roles             | List/search/detail; staff text/PDF draft, edit, approval, errors/retry and delete                         |
| updates                 | All roles             | Resource/research sections, detail, publish/delete and PDF attachment lifecycle                           |
| calendar                | All roles             | Calendar/date selection, populated events, create/delete and load/retry states                            |
| moderation              | Staff                 | Queue plus Discussions, Guides, Groups and Members; action dialogs and deep mutations                     |
| audit                   | Staff                 | Audit Ledger entry page, Open Audit Ledger action and activity dialog; not an automatically opened modal  |
| admin                   | Opted-in system admin | Overview, Data, Actions, Preview, Diagnostics and Audit log; guarded representative mutations             |

The repeatable main-route sweep has **21 role/route combinations** (3 public +5 care +6 clinician +7 admin). Audit/registration/valid-reset/detail and other revealed states are additional checks. The generic reset snapshot is a fallback, not proof of the valid-token flow.

## Twenty-seven workflow groups

These are explicit accounting groups, not a count of individual clicks or every possible branch. All described checks were executed freshly; existing regression scripts were reused only as executable tests, with new output directories and no inherited pass result.

| ID  | Verified journey                                                                                                  | Fresh evidence                                                    |
| --- | ----------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| F01 | Public authentication screens and normal sign-in as three roles                                                   | route sweeps; role-specific workflow login                        |
| F02 | Account, theme/text controls, explicit close, focus and short-height reachability                                 | before/after, reachability, misc                                  |
| F03 | Password mismatch/wrong-current, visible failure, success/new login/restoration and renewal race                  | regression/completion-states, reachability, password-race logs    |
| F04 | Invitation creation and registration through demographic/password/agreement steps                                 | registration                                                      |
| F05 | Valid one-use local reset, normal login and reuse rejection                                                       | reset; current fixture already had demographic details            |
| F06 | Feed browsing, search/filter/empty and long-title detail                                                          | misc, long-title-before/after                                     |
| F07 | Question composition, long values, service failure, retained draft and retry                                      | regression/completion-states                                      |
| F08 | Own pending question edit and confirmed withdrawal                                                                | regression/post-lifecycle                                         |
| F09 | Published discussion and helpful toggle/restoration                                                               | regression/post-lifecycle                                         |
| F10 | Root/nested replies, own edit/save/cancel, staff publication/removal                                              | regression/replies                                                |
| F11 | Queue publication, private reply and rejection                                                                    | regression/deep, staff-before/after                               |
| F12 | Discussion close/reopen and confirmation                                                                          | regression/post-lifecycle                                         |
| F13 | Guide browsing and reader detail                                                                                  | misc, route sweeps                                                |
| F14 | Text guide draft, edit, approval and deletion                                                                     | regression/deep                                                   |
| F15 | PDF extraction failure/replacement, save failure/retry, protected retrieval, approval/deletion                    | regression/pdf                                                    |
| F16 | Companion search/response/error-to-draft, reset, close, keyboard, dark and height adaptation                      | companion-flow, reusable-final, reachability, height-before/after |
| F17 | Groups view and normal group creation                                                                             | misc, groups-before/after                                         |
| F18 | Member contact/movement and restoration                                                                           | regression/deep, sections                                         |
| F19 | Notification inbox and preferences off/defaults, failed load/save/retry and persisted reopen                      | misc, regression/completion-states                                |
| F20 | Activity ledger entry and dialog                                                                                  | misc                                                              |
| F21 | Calendar/event creation and deletion                                                                              | regression/functional, staff-before/after                         |
| F22 | Resource/research publication, invalid/replaced/removed PDF, cached-upload retry, protected download and deletion | regression/attachments, regression/functional                     |
| F23 | All six admin sections                                                                                            | sections                                                          |
| F24 | Admin Data create/delete, reason/table confirmation, wrong/correct password                                       | regression/admin-mutation                                         |
| F25 | Typed admin action preview/commit                                                                                 | regression/admin-actions                                          |
| F26 | Populated read-only preview and write rejection before network                                                    | regression/preview-guard                                          |
| F27 | Inactivity warning/stay/draft retention/expiry and missing/401 session return                                     | session-lifecycle, session-before/after                           |

Calls were inspected without placing them. No actual mail or external message was sent. Admin coverage uses representative Data/action families rather than every destructive command in the generic console. Physical-device, assistive-technology and production-service limitations are listed in FINAL_REPORT.
