# Fresh test results

Acceptance applies to this pass from baseline `a523df5`, not historical reports. The actual local app/API and synthetic users were used; normal cookie login was retained. Browser fault injection simulated failing reads/writes without changing the API contract.

## Browser evidence

| Check                       | Final result                       | Scope                                                                                    |
| --------------------------- | ---------------------------------- | ---------------------------------------------------------------------------------------- |
| Chromium route matrix       | 231 records, 210 PNG               | 21 role/routes ×10 exact required sizes, plus 21 axe records                             |
| Firefox route matrix        | 231 records, 210 PNG               | Same; local Firefox, not physical device                                                 |
| WebKit route matrix         | 231 records, 210 PNG               | Same; Linux WebKit, not Safari/iOS certification                                         |
| Revealed states             | 108 records, 90 PNG                | 18 state groups ×5 sizes, plus axe                                                       |
| Dialogs                     | 33 checks, 28 PNG, zero findings   | Account/password/Companion/support, seven sizes and keyboard focus                       |
| Native Chromium zoom        | 84 records, 63 PNG                 | 21 routes ×125/150/200%, plus axe                                                        |
| Targeted fixes              | 22 records, 20 PNG                 | Normal and 130% dark; calendar controls, row editor/scrolling                            |
| Short screen, three engines | 3 result files, 6 PNG              | 568×320, large text, placement/focus/month activation/portrait resize                    |
| Session lifecycle           | 7 records, 16 PNG                  | Warning, contained focus, stay/draft, expiry, missing cookie, server 401                 |
| Companion                   | 5 records, 15 PNG                  | No-match, 503 fallback, preserved discussion draft, dark theme, close focus              |
| Companion citation          | Matching real local guide returned | Staff-created/approved indexed text guide appears as Page 1 source; fixture then deleted |
| Invitation registration     | 4 records, 12 PNG                  | Staff-issued invitation, demographics, agreement/password, fully loaded feed             |
| Valid password reset        | 4 records, 8 PNG                   | Isolated one-use fixture, successful reset/login and rejected reuse                      |

The route matrices report no document overflow, header overlap, offscreen header buttons, broken images, uncaught page errors or axe violations under the configured WCAG A/AA tags. Axe is automated evidence, not a complete conformance claim. Native zoom records report no overflow/offscreen controls or axe violations. Required sizes: 1920×1080, 1440×900, 1366×768, 1280×720, 1024×768, 768×1024, 430×932, 390×844, 360×800, 320×568. Supplemental short/landscape cases include 568×320, 844×390 and 1024×400.

## Functional exercises

| Suite                        | Records / PNG | Executed behavior                                                                                                  |
| ---------------------------- | ------------- | ------------------------------------------------------------------------------------------------------------------ |
| Guarded Data mutation        | 6 /20         | Create/preview/delete isolated setting; wrong and correct reauthentication                                         |
| Typed admin action           | 2 /8          | Create-cohort preview, exact typed confirmation, successful audit receipt                                          |
| Read-only preview            | 2 /4          | Populated preview; intercepted write rejected before any post request                                              |
| Text guide/moderation/member | 10 /36        | Draft/edit/approve/delete; publish/private/reject; move and restore member                                         |
| PDF guide                    | 7 /20         | Invalid file, replacement/extraction, 503 retry, protected retrieval, approve/delete                               |
| Resource attachment          | 7 /16         | Invalid/remove/replace, create failure/retry without duplicate upload, retrieval/delete                            |
| Replies                      | 8 /32         | Root/nested submission, edit/cancel, staff publish/remove                                                          |
| Post lifecycle               | 7 /24         | Pending edit/withdraw, helpful restore, close/reopen                                                               |
| Completion states            | 13 /40        | Long composer/error/retry, password errors, notification preference load/save failures/recovery, resource sections |
| Event/resource publishing    | 4 /4          | Create/delete through the actual staff UI                                                                          |
| Role/notification            | 5 /0          | Keyboard notification destination; clinician denied admin route                                                    |

These support the 27 representative workflow groups in PAGE_INVENTORY; records and screenshots are not separate workflow counts. Not every generic administrative command or combinatorial state was executed. No production data was touched, and real SMTP was unavailable.

## Source gates and harness corrections

- Frontend unit tests: **124 passing across 34 files**, including two added regressions for stale queries and the short-screen portal/focus cycle.
- Isolated lazy-loading tests: **8 passing**.
- Production frontend/API build: passed.
- Final verify: **passed** typecheck, ESLint, repository formatting, 124 frontend tests and **four release-packaging tests**.
- Changed-query unit regression was observed failing on the old implementation before applying the fix.
- Failed initial API-interruption attempts are excluded; successful reruns supply the workflow evidence.
- Session-expiry/logout invalidates that synthetic user's other sessions. Concurrent care-account runs therefore timed out; those checks were rerun after the expiry exercise completed. These were not counted as passes.
- First revealed-state harness used the wrong admin navigation name; corrected and rerun. Final state captures allow transitions/resize to settle before screenshots. A registration capture initially showed Loading; it was replaced with a fully loaded feed capture.
- Dialog resize geometry briefly reflected the previous viewport at 0ms; at 250ms it was correct. The reusable dialog runner now waits 250ms after resize, with the same assertions. No stable clipping defect was dismissed.

## Visual inspection

Reviewed new baseline contact sheets for all 21 route/roles, all ten-size before/final comparison sheets, supplemental Firefox/WebKit mobile sheets, revealed panels, targeted normal/large-dark cases, dialog sheets and workflow mobile states. Full-size checks were used for calendar obstruction, admin row wrapping, pending/error/empty states and audit-log transition correctness. Full-page screenshots can place fixed navigation in the middle of the full document; pointer/scroll/focus tests separately verify live interaction. Screenshots are layout evidence, not a claim that every pixel or assistive-technology announcement was manually certified.
