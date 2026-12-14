# Page and workflow inventory

Fresh baseline `a523df5`. Source discovery used App/controller location branches, feature components, API adapters, README roles and normal authenticated navigation. The product supports care partners, clinician moderators and an opted-in system administrator; questions/resources are scoped by condition and group. The actual React/Vite/Tailwind frontend and Express/TypeScript API run locally with explicitly configured development PGlite and synthetic accounts.

## Route families

| Family                  | Access         | Meaningful states in this pass                                                                               |
| ----------------------- | -------------- | ------------------------------------------------------------------------------------------------------------ |
| Sign in                 | Public         | Normal login as all three roles; invalid/missing session                                                     |
| Forgot password         | Public         | Request form; real SMTP unavailable                                                                          |
| Reset password          | Public token   | Missing-token fallback and isolated one-use token workflow                                                   |
| Invitation registration | Public token   | Staff-issued invitation, demographic step, agreement/password, successful sign-in                            |
| Feed                    | All roles      | Populated cards, my posts, filters/search/empty, details, replies, editing/withdrawal and close/reopen       |
| Compose                 | All roles      | Initial form, long draft, failure/retry and submitted state                                                  |
| Guides                  | All roles      | Search/list/page/detail; staff choices, text/PDF upload/extraction/error/retry/edit/approve/delete           |
| Resources/research      | All roles      | Sections/search/detail; staff creation/attachments/error/retry/delete                                        |
| Calendar                | All roles      | Whole month, selected day/empty, previous/next/today; staff add/delete                                       |
| Moderation              | Staff          | Queue, Discussions, Guides, Groups, Members; publish/private/reject, group creation/member movement          |
| Audit                   | Staff          | Entry page and activity ledger dialog                                                                        |
| Admin console           | Opted-in admin | Overview/Data/Actions/Preview/Diagnostics/Audit log; read/write safeguards, current/pending/error/empty rows |

Twelve families derive from eleven accepted tab values plus invitation-token registration. Discussion/guide/resource details are additional states rather than invented route families. The repeated sweep covers 21 role/routes: 3 public +5 care +6 clinician +7 admin. Registration, valid reset, audit and revealed states are tested separately. The generic reset snapshot is a missing-token fallback.

## Workflow accounting

The report counts representative workflow groups, not clicks or every possible combination: authentication; account/accessibility controls; password validation; invitation/registration; valid reset; feed search/filter/my-posts; question submission/retry; pending edit/withdrawal; helpful/close/reopen; root/nested replies; guide reader; text guide lifecycle; PDF guide lifecycle; companion/support; group creation; member movement; moderation publication/private/rejection; notifications/preferences; activity ledger; calendar/event lifecycle; resource/research/attachment lifecycle; six admin sections; guarded Data mutation; typed action; read-only preview; delayed/failed/empty Data query; inactivity/current-session return. Actual executed coverage and any harness failures belong in TEST_RESULTS.

There is no separate public marketing homepage, checkout, standalone analytics chart or production profile-management page in the discovered app. Admin command families use representative guarded operations; they are not all destructive commands in the generic console. Physical-device keyboards, native screen-reader sessions, real mail delivery and field telemetry require unavailable devices/services and are not recorded as audited.
