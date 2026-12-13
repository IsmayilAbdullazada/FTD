export const DISCUSSION_TOPICS = [
  'Behavior management',
  'Hygiene management',
  'Incontinence management',
  'Local support groups',
  'Day program',
  'Companion care',
  'Activities',
  'Safety',
  'Residential facility',
  'Therapist',
  'PT/OT/Speech',
  'Care manager',
  'Social worker',
  'Elder care attorney',
  'Financial planner',
  'Useful products',
  'Useful services',
  'Friendly help',
  'Social get together',
  'Other',
] as const;

export type DiscussionTopic = (typeof DISCUSSION_TOPICS)[number];

export function isDiscussionTopic(value: string): value is DiscussionTopic {
  return DISCUSSION_TOPICS.some((topic) => topic === value);
}
