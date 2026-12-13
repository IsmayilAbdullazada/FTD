# Screenshot and evidence index

Root: `/workspace/work/ui-audit/evidence/`. PNGs, raw results, synthetic data and browser profiles remain outside tracked production assets. The report/checklist/inventory are committed; external evidence requires this retained workspace. No public archive or permanent screenshot hosting is implied.

| Directory         | PNGs | JSON records | Interpretation                                                                                                                                         |
| ----------------- | ---: | -----------: | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| before            |   84 |          105 | Pre-edit route baseline; initially empty care data and one transient guide 502. Counts/content differ from later synthetic data.                       |
| completion-final  |   84 |          231 | Final Chromium role/route sweep; 210 measurements + 21 scans.                                                                                          |
| firefox-final     |   84 |          231 | Final Firefox role/route sweep; Linux headless environment overrides documented in TEST_RESULTS.                                                       |
| webkit-final      |   84 |          231 | Final Linux WebKit role/route sweep; user-local test-browser libraries, not physical Safari.                                                           |
| native-zoom       |   63 |           84 | Actual Chromium zoom 125/150/200%; 63 measurements + 21 scans, 1280×720 browser.                                                                       |
| workflows-final   |  236 |          298 | 59 role/states and focus checks. Historical missing-phone contrast finding was fixed and rescanned in last-checks; not every historical scan is clear. |
| extended          |   20 |            6 | Registration details/password/completion and reject/private dialogs. Historical private-label contrast was subsequently fixed.                         |
| extended-final    |   44 |           12 | Write-guide, failure/retry, dark care routes and actual skip-link focus.                                                                               |
| last-checks       |   20 |           28 | Account explicit close/focus, bounded queue, missing-phone contrast, admin light/dark, reduced motion.                                                 |
| clearance-check   |   20 |           28 | Controlled-scroll targeted scans; clears obscured-target resize artifacts.                                                                             |
| functional        |    5 |            5 | Real local care submission and event/update create/delete outcomes.                                                                                    |
| deep              |   36 |           10 | Text-guide lifecycle, moderation publish/reject/private-send, member move/restore. Scrolled-resize findings superseded by controlled follow-ups.       |
| reset             |   12 |            5 | Valid local one-use token: intake/password/success; normal login and reuse rejection.                                                                  |
| integrated        |   84 |          231 | Route sweep after upstream integration before PR #23; superseded by completion-final.                                                                  |
| pdf               |   20 |            7 | Invalid/extracted PDF, save failure/retry, approval/deletion and protected download.                                                                   |
| replies           |   32 |            8 | Root/nested pending/edit/save/cancel/publish/remove; latest scans clear.                                                                               |
| admin-preview     |    4 |            2 | Populated read-only care preview and action reason validation.                                                                                         |
| admin-mutation    |   20 |            6 | Admin Data create/delete, reason/table confirmation and wrong/correct password safeguards.                                                             |
| admin-actions     |    8 |            2 | Typed create-cohort preview/commit.                                                                                                                    |
| preview-guard     |    4 |            2 | Preview composer blocked before POST; zero write requests.                                                                                             |
| session           |   16 |            7 | Warning/focus/stay/draft retention, inactivity expiry, missing/401 session.                                                                            |
| completion-states |   40 |           13 | Preferences errors/recovery/persistence, long composition, submit error/retry, password rejection, resource/research sections.                         |
| input-bounds      |    4 |           17 | Age and password boundary checks; masked password screenshot.                                                                                          |
| password-success  |    8 |            4 | Normal successful change/new login/restoration of synthetic fixture.                                                                                   |
| attachments       |   16 |            7 | Research PDF invalid/remove/replacement, failed create/retry without duplicate upload, protected download and deletion.                                |
| post-lifecycle    |   24 |            7 | Pending question editing/withdrawal, helpful toggle restored, staff close/reopen.                                                                      |

`reflow.json` contains 35 root-text measurements across seven widths and five sizes through 200%; this is separate from native browser zoom. `role-notification/results.json` records route/authoring restrictions and keyboard notification destination checks.

Earlier `after`, `final`, `workflows` and `firefox-completion` directories are intermediate runs, not additional independent coverage. Latest reruns overwrite same-phase evidence. Historical failures and harness mistakes are described in TEST_RESULTS; a finding is reported resolved only after its corrected acceptance check.

Before/after: `before/care-feed-320.png` → `completion-final/care-feed-320.png`; `before/admin-admin-390.png` → `completion-final/admin-admin-390.png`. Popover/error/focus improvements sometimes have source/test evidence without a pre-edit popup screenshot.

Individual captures and contact sheets were visually inspected, including `/workspace/work/ui-audit/review-completion.jpg`. Full-resolution review was selective. Fixed navigation in full-page captures appears at the viewport scroll position; assess it with the recorded viewport, not as content attached to that point in the long page.
