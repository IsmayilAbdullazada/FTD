// Automatic data refresh intervals in milliseconds.
export const REFRESH_INTERVALS = {
  NOTIFICATIONS: 10_000,
  DISCUSSIONS: 10_000,
  DISCUSSION_DETAIL: 5_000,
  MODERATION: 15_000,
  COHORTS: 30_000,
  MEMBERS: 30_000,
  UPDATES: 60_000,
  EVENTS: 60_000,
  GUIDES: 120_000,
} as const;
