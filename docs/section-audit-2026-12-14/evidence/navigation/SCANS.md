# Evidence scope

The user revised the audit toward practical workflow problems and representative devices. No complete exhaustive viewport matrix or accessibility conformance pass is claimed for part 4.

The final implementation passed 36 configured touch cases, 18 native Chrome zoom cases, three isolated real API navigation/sign-out journeys, source verification, loading tests and both production builds. Touch cases cover the three roles, two theme/text configurations and phone/tablet views. Native zoom uses the browser extension to set real 125%, 150% and 200% zoom. Screenshots are selected evidence; they do not each imply an axe scan.

Earlier focused checks passed 36 cross-engine focus/hover cases and 18 blocked-storage cases. Later readability changes were checked with six account cases and ten shared-region word checks. The final touch and native zoom sets reran the resulting layouts. All API accounts and response fixtures are isolated synthetic test data. No telephone calls were placed.

The expanded full-matrix attempt stopped on the strict label-content-name-mismatch rule for the account/avatar button: its action is named Account menu while its visible content identifies the current user. This remains documented in deferred-profile-label.json. It is deferred under the revised practical scope, not represented as a passing conformance check. The separate mobile Posts/Review naming failures were fixed; before/after browser accessibility records are retained.

Interrupted full sweeps and their partial results are diagnostic and excluded from acceptance. Physical devices, real assistive technology and production SMTP/delivery were not verified here. Private fixtures, credentials and full image sets remain outside the repository.
