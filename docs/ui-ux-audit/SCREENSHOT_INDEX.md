# Screenshot index

Screenshots are outside production assets and are intentionally not committed. Root: `/workspace/work/ui-audit/evidence/`.

| Directory       | Contents                                        | Interpretation                                                                                                                                                                                 |
| --------------- | ----------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| before          | 84 full-page PNGs, 105 measurement/scan records | Pre-edit route baselines. Care feed initially empty; data/service setup changed during this run. One clinician guide capture is a transient 502. Do not compare data counts as design changes. |
| after           | Initial post-edit sweep                         | Intermediate, superseded by final.                                                                                                                                                             |
| final           | 84 PNGs, 231 records                            | 21 role/routes × 10 viewport checks + 21 axe scans. Screenshots at 1440,768,390,320. Remaining viewport entries are measurements.                                                              |
| workflows       | Earlier 59-state captures                       | Intermediate checks with contrast/target findings and earlier harness navigation errors.                                                                                                       |
| workflows-final | 236 PNGs, 298 records                           | 59 role/states × 4 widths + scans + account-focus checks. One missing-phone contrast finding was fixed after this pass; see last-checks.                                                       |
| extended        | 20 PNGs                                         | Registration details, password, completion; rejection/private-reply dialogs. Private label contrast fixed later.                                                                               |
| extended-final  | 44 PNGs, 12 records                             | Write-guide/private-reply dialogs, error/retry states, 5 dark routes and skip-link focus.                                                                                                      |
| functional      | 5 PNGs                                          | Real local question submit and event/update create/delete outcomes.                                                                                                                            |
| last-checks     | Targeted latest verification                    | Account touch close, bounded queue, members including missing phone, overview in light/dark, reduced motion.                                                                                   |
| reflow.json     | 35 measurements                                 | Seven widths at 100/125/130/150/200% root text. Last run found no document overflow/header overlap. This is text resizing, not native browser zoom.                                            |

Useful before/after comparisons: `before/care-feed-320.png` vs `final/care-feed-320.png` (header); `before/admin-admin-390.png` vs `final/admin-admin-390.png` (overview). Popover/error/keyboard improvements have source or automated supporting evidence where pre-edit screenshots are unavailable.

Visual review used individual images and contact sheets under `/workspace/work/ui-audit/review-*.jpg`. Detailed full-resolution review was selective; not every long capture was inspected pixel-by-pixel. Automated checks complement that review. Fixed controls in full-page screenshots appear at the viewport scroll position and should be assessed using viewport context as well.

## Additional completed workflows

- `deep/`: 36 PNGs for nine guide/moderation/member states plus one restoration result. Some scans reflect partially scrolled resize positions; `clearance-check/` is the controlled follow-up.
- `reset/`: 12 PNGs for intake/password/success; results include successful normal login and rejection of token reuse.
- `clearance-check/`: 20 PNGs for account/queue/members/overview and controlled scroll-reset scans, with no findings.

- `admin-preview/`: 4 PNGs and results for populated care-partner preview plus action reason validation.

## Resumed pass

- `integrated/`: 84 PNGs and 231 records after integrating main before PR #23 merge.
- `pdf/`: 20 PNGs for invalid document, extracted PDF, save failure, approval and deletion; protected PDF retrieval checked separately. Reused existing bundled PDF in the isolated instance; no newly authored clinical content.
- `replies/`: 32 PNGs for root pending/edit/save/cancel and nested pending/publish/remove confirmation/removal; all latest scans clear.

These directories contain the latest reruns. The first invalid PDF/reply-edit captures were superseded; baseline findings are recorded in TEST_RESULTS rather than represented as retained before-images.
