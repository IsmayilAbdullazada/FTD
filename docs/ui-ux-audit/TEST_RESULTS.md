# Test results

> Historical audit record: completion statements below apply to the earlier audit scope. The current sequential re-audit remains in progress; see [current coverage](../section-audit-2026-12-14/COVERAGE.md).

Scope: actual local application, isolated PGlite database, normal authentication, synthetic accounts/content. Production was neither accessed nor modified. Browser checks supplement the real PostgreSQL CI suite.

## Repository gates

- Frontend verification: typecheck, ESLint, Prettier, Vitest and release-packaging tests. The completion run passed all gates.
- Passed current suite: 117 frontend tests in 33 files and 4 packaging tests; 8 additional slow-loading App tests run separately.
- Frontend and backend builds pass. Current main entry is about 337.50 kB / 95.55 kB gzip. This is a bundle measurement, not a performance score or measured improvement.
- PR #23 and #24 both passed GitHub CI on PostgreSQL 16 and 18, including backend/integration and Docker checks. The completion PR must pass the same checks before merging.

## Browser matrix

Each engine run contains 210 viewport measurements and 21 axe scans (231 records). Exact sizes: 1920×1080, 1440×900, 1366×768, 1280×720, 1024×768, 768×1024, 430×932, 390×844, 360×800, 320×568. Four widths per role/route have full-page PNGs: 1440, 768, 390 and 320.

| Run                        | Result                                        | Meaning                                                                                                                                           |
| -------------------------- | --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Chromium final route sweep | 231 records, no recorded findings             | Entire enumerated role/route matrix after source refinements                                                                                      |
| Firefox final              | 231 records, no recorded findings             | Same role/route matrix, 84 PNGs                                                                                                                   |
| WebKit final               | 231 records, no recorded findings             | Same role/route matrix, 84 PNGs; Linux WebKit, not physical Safari                                                                                |
| Native Chromium zoom       | 63 measurements + 21 scans, no findings       | 21 role/routes at 125%, 150%, 200%; actual browser tab zoom through extension API; 1280px outer width becomes 1024/853/640 CSS px and DPR changes |
| Root text resizing         | 35 measurements, no overflow/header collision | Seven widths, 100/125/130/150/200%; distinct from browser zoom                                                                                    |

Checks include document overflow, overlapping/offscreen header buttons, broken images, page exceptions and axe WCAG A/AA rules. Zero recorded findings is limited to the tested states and rules.

Firefox initially failed because its profile/config directory was read-only; an external XDG config/cache directory resolved that. Renderer sandbox restrictions required test-browser-only preferences/environment overrides. WebKit needed user-local libraries from the configured Debian mirror and a local browser wrapper that preserves their search path. No system packages, app authentication, API permissions or production security settings were changed. Native zoom used a local test extension with Chrome for Testing; it is not shipped with the app.

## Workflow and state acceptance

- 30 groups are enumerated in PAGE_INVENTORY. Browser lifecycle tests used normal UI; API reads retrieved protected PDFs or fixture identifiers. No authorization bypass was introduced.
- Guide errors: invalid PDF message remains in the dialog beyond the former transient notice window; replacement clears it; valid extraction succeeds. Injected save 503 preserves draft; retry/approval/deletion succeeds. Protected retrieval is HTTP 200 and starts `%PDF-`.
- Replies: root/nested pending creation, own edit/save/cancel, staff publish and confirmed removal pass. The previously unnamed edit field is now labeled; latest 8 state scans clear.
- Admin: created and deleted a uniquely named synthetic app_settings fixture. Reason/exact table text required; wrong password rejected, correct password allowed deletion. Typed create-cohort action preview/commit passed. Care preview rendered populated content and blocked composer submission before any POST reached the network.
- Session: warning appears before 15 minutes, focus stays inside, Stay Signed In preserves the draft, inactivity eventually signs out and clears private draft; missing cookie and intercepted 401 return to login. Four-width state scans clear. Test clock jumps were stabilized after focus-restoration scrolling; earlier harness timeouts are not reported as passing app failures.
- Input: both age fields accept 0/130, reject -1/131/fraction/empty. Registration password rejects 7, accepts 8 and 128, caps input at 128. Long question title/body reflow without document overflow; injected create error preserves both and retry succeeds.
- Preferences: load 503/retry, optional emails off, required email explanations retained, save 503/retry, reopen persistence, defaults restored. All captured scans clear.
- Password: mismatch and wrong current password errors pass; successful change, login with new password and restoration pass. A harness initially waited for a heading where the success text is a status; the isolated fixture was restored and the corrected full sequence passed.
- Research attachment: invalid PDF, replacement/removal, upload/create error, retry without duplicate upload, published detail, protected PDF and deletion pass; four state scans clear.
- Text guide, moderation rejection/private send, member move/restore, invitation/registration, token reset/login/reuse rejection, calendar/event/update create/delete and skip-link focus were completed in earlier preserved runs.

Unit regressions added during the audit cover update/event failure/retry and keyboard details, PDF error persistence/draft preservation and both guide-dialog variants. Existing session timer/race/notification/topic tests remain intact. Small semantics/styling changes use browser acceptance and existing suites rather than tests that merely repeat implementation.

## Interpretation and unavailable checks

Some earlier viewport resizes while already scrolled produced obscured-target scan artifacts. Controlled scroll-reset follow-ups clear them; focus scroll clearance is retained. The baseline care feed was initially empty and one guide page saw a service-restart 502. No claim is made that data-count differences are design improvements. Not every long PNG received pixel-by-pixel review; individual pages and contact sheets were visually inspected alongside automated measurements.

Real screen-reader output, physical iOS/Android keyboards and devices, Windows high contrast, production email delivery and field performance telemetry remain unavailable. Touch emulation and accessibility semantics do not substitute for those checks. No WCAG certification or real-world Core Web Vitals improvement is claimed.
