# Screenshot and measurement index

Eight selected new, synthetic-data screenshots are retained in Git for review, together with measurements and SHA-256 manifest. No credentials, cookies, invitation/reset tokens or production records are included.

| Finding                     | Before                                                 | After                                                              |
| --------------------------- | ------------------------------------------------------ | ------------------------------------------------------------------ |
| Calendar at 320px           | [Wrapped Today](evidence/calendar-before.png)          | [Readable grouped controls](evidence/calendar-after.png)           |
| Admin Data at 320px         | [Letter-wrapped action](evidence/rows-before.png)      | [Single-line action](evidence/rows-after.png)                      |
| Failed changed query        | [Obsolete editable results](evidence/query-before.png) | [Error, retry and unavailable results](evidence/query-after.png)   |
| Short landscape, large text | [Obstructed month target](evidence/short-before.png)   | [Header launcher and reachable calendar](evidence/short-after.png) |

The short pair uses the baseline calendar source for reproduction and the final Chromium source for interaction; dates may differ because Next month is activated. Data counts differ as local workflows create synthetic fixtures. These are recorded comparisons, not a pixel-identical fixture benchmark.

[Cold-login measurements](evidence/performance.json), [decoded font integrity](evidence/font-integrity.json), [file checksums](evidence/manifest.json).

Full local evidence root: `/workspace/work/ui-review-2026-12-14/evidence`. Raw evidence is intentionally outside Git; availability lasts with this workspace. Baseline: `routes-before` (210 PNG), `states-before` plus `admin-before`. Final: `chromium-final`, `firefox-final`, `webkit-final` (210 PNG each), `states-final` (90), `targeted-final` (20), `dialogs-final` (28), `native-zoom` (63), `short-engines` (6), `session-lifecycle` (16), `companion-flow` (15), `companion-citation`, `registration` (12), `reset` (8), `regression/*` (204 total). `comparison/*` contains the 21 ten-size before/after sheets; `review/*` contains supplementary contact sheets. Earlier partial/diagnostic runs remain external and are not acceptance results.

Reusable repository runners: `scripts/ui-audit.mjs` and `scripts/ui-dialog-audit.mjs`. This pass's external runners and fault-injection scripts are adjacent to the evidence root. Never copy the external environment/account/reset-token files into the repository.
