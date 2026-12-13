# Page and state inventory

The product is a React SPA, not a collection of server-rendered page paths. Navigation is managed by `src/app/lib/appLocation.ts` and `useAppViewState.ts`.

12 route families discovered: 11 accepted `tab` values plus invitation registration via token. Two detail families use `post` and `resource` parameters. Screen count is not a claim that all possible states were enumerated.

| Family           | Access               | Browser coverage                                                                                                                                                          |
| ---------------- | -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| login            | Public               | All ten sizes; real login for all three roles; invalid-login unit regression                                                                                              |
| forgot-password  | Public               | All ten sizes; form, no mail delivery                                                                                                                                     |
| reset-password   | Public               | Valid local token: intake/password/reset/login and one-use rejection, 4 widths; mail delivery not tested                                                                  |
| invitation token | Public               | Staff creates local invitation; details → password/agreement → successful account; 4 widths                                                                               |
| feed             | All roles            | 10 sizes each role; pagination, populated/empty search, filters, discussion detail, replies visible                                                                       |
| compose          | All roles            | 10 sizes each role; care question submitted through actual API                                                                                                            |
| knowledge        | All roles            | 10 sizes; guide detail; staff write-guide dialog; draft/edit/approve/delete lifecycle committed locally                                                                   |
| updates          | All roles            | 10 sizes; detail/create; publish/delete local synthetic update; simulated 503 and successful retry                                                                        |
| calendar         | All roles            | 10 sizes; selected date; event create/delete; simulated 503 and successful retry                                                                                          |
| moderation       | Staff/admin          | 10 sizes; queue; discussions, guides, groups, members; create group, invite, new post and activity dialogs; publish/reject/private-send and member reassignment completed |
| audit            | Staff/admin          | Activity ledger opened through workspace; this destination opens a modal                                                                                                  |
| admin            | System admin, opt-in | 10 sizes overview; Data, Actions, Preview, Diagnostics and Audit log at 4 sizes; no admin mutation committed                                                              |

21 role/route snapshot combinations were captured in the baseline and final route sweeps (3 public + 5 care + 6 clinician + 7 admin). The reset snapshot is explicitly a fallback, not valid-link verification. 59 additional role/state combinations were captured in the workflow sweep, with registration/error/dark-mode states captured separately.

Shared state coverage: account/appearance, text size, clinic lines, notifications, change password, discussion filters, empty search, resource details, guidelines through registration, and reduced motion. Five care-facing routes also captured in dark mode.

Unfinished coverage is enumerated in MASTER_CHECKLIST. No real customer data, production account or production service was used.
