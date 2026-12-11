import type { UserRole } from '../lib/roles.js';
import type { ActivityKind } from './activityDefinitions.js';

const care = 'CARE_PARTNER';
const moderator = 'CLINICIAN_MODERATOR';
const admin = 'SYSTEM_ADMIN';
const everyone = [care, moderator, admin] as const;

type EventRule = {
  id: string;
  label: string;
  description: string;
  roles: readonly UserRole[];
  defaults?: readonly UserRole[];
  required?: true;
  events: readonly ActivityKind[];
};

const rules = [
  {
    id: 'accountSecurity',
    label: 'Your account security',
    description:
      'Password-change confirmations and password reset links you request.',
    roles: everyone,
    required: true,
    events: ['PASSWORD_CHANGED'],
  },
  {
    id: 'invitations',
    label: 'Invitation to join',
    description: 'The sign-up email sent when the clinic invites you.',
    roles: [care],
    required: true,
    events: [],
  },
  {
    id: 'clinicalAdvice',
    label: 'Clinical follow-up for your discussion',
    description: 'A moderator asks you to contact your care team.',
    roles: [care],
    required: true,
    events: ['POST_CLINICAL_FOLLOWUP'],
  },
  {
    id: 'clinicalQueue',
    label: 'Clinical follow-up requests',
    description: 'A discussion needs follow-up from the moderation team.',
    roles: [moderator],
    required: true,
    events: ['CLINICAL_FOLLOWUP_REQUIRED'],
  },
  {
    id: 'staffSecurity',
    label: 'Staff account security',
    description:
      'Repeated failed staff sign-ins, staff password reset requests, and staff password changes.',
    roles: [admin],
    required: true,
    events: ['ADMIN_ACCOUNT_SECURITY'],
  },
  {
    id: 'deliveryFailures',
    label: 'Email delivery failures',
    description:
      'Invitation, password recovery, or notification email delivery fails after the available attempts.',
    roles: [admin],
    required: true,
    events: ['ADMIN_EMAIL_DELIVERY_FAILED'],
  },
  {
    id: 'postReview',
    label: 'Discussions awaiting review',
    description: 'New or updated discussions enter the moderation queue.',
    roles: [moderator],
    defaults: [moderator],
    events: ['POST_REVIEW_REQUIRED'],
  },
  {
    id: 'replyReview',
    label: 'Replies awaiting review',
    description: 'New or updated replies enter the moderation queue.',
    roles: [moderator],
    defaults: [moderator],
    events: ['REPLY_REVIEW_REQUIRED'],
  },
  {
    id: 'guideReview',
    label: 'Guides awaiting review',
    description: 'A new guide draft needs review.',
    roles: [moderator],
    defaults: [moderator],
    events: ['GUIDE_REVIEW_REQUIRED'],
  },
  {
    id: 'guideApproval',
    label: 'Approval of my guides',
    description: 'A guide you uploaded is approved.',
    roles: [moderator],
    events: ['GUIDE_APPROVED'],
  },
  {
    id: 'invitationAccepted',
    label: 'My invitations accepted',
    description: 'A care partner signs up through an invitation you sent.',
    roles: [moderator],
    events: ['INVITATION_ACCEPTED'],
  },
  {
    id: 'adminAudit',
    label: 'Sensitive admin actions',
    description:
      'Another administrator completes a destructive action in the admin console.',
    roles: [admin],
    defaults: [admin],
    events: ['ADMIN_CONSOLE_ACTION'],
  },
  {
    id: 'adminGuides',
    label: 'Guide publication changes',
    description:
      'A guide is approved, unpublished, or restored to publication.',
    roles: [admin],
    events: ['ADMIN_GUIDE_PUBLISHED'],
  },
  {
    id: 'adminOnboarding',
    label: 'New care partner registrations',
    description:
      'A care partner finishes signing up or is added by an administrator.',
    roles: [admin],
    events: ['ADMIN_USER_ACTIVITY'],
  },
  {
    id: 'publication',
    label: 'Publication of my discussions',
    description: 'A discussion you submitted is approved for publication.',
    roles: everyone,
    defaults: [care],
    events: ['POST_APPROVED'],
  },
  {
    id: 'replyApproval',
    label: 'Approval of my replies',
    description: 'A reply you submitted is approved for publication.',
    roles: everyone,
    events: ['REPLY_APPROVED'],
  },
  {
    id: 'moderationDecisions',
    label: 'When my submission is declined',
    description: 'A discussion or reply you wrote is declined by a moderator.',
    roles: everyone,
    defaults: [care],
    events: ['POST_NOT_PUBLISHED', 'REPLY_NOT_PUBLISHED'],
  },
  {
    id: 'publicReplies',
    label: 'Public replies to me',
    description: 'Someone replies to your discussion or comment.',
    roles: everyone,
    defaults: [care, moderator],
    events: ['POST_REPLY', 'REPLY_RESPONSE'],
  },
  {
    id: 'privateMessages',
    label: 'Private replies and messages',
    description: 'You receive a private discussion reply or a direct message.',
    roles: [care, moderator],
    defaults: [care, moderator],
    events: ['PRIVATE_REPLY', 'PRIVATE_MESSAGE'],
  },
  {
    id: 'discussionChanges',
    label: 'Changes to my discussions and replies',
    description:
      'A moderator edits or removes your content, closes or reopens your discussion, or changes its reply policy.',
    roles: everyone,
    events: [
      'POST_UPDATED',
      'REPLY_UPDATED',
      'POST_CLOSED',
      'POST_REOPENED',
      'POST_REMOVED',
      'REPLY_REMOVED',
      'REPLY_POLICY_CHANGED',
    ],
  },
  {
    id: 'submissionReceipts',
    label: 'Receipts for my submissions',
    description: 'Your discussion or reply is submitted for review.',
    roles: [care],
    events: ['POST_SUBMITTED', 'REPLY_SUBMITTED'],
  },
  {
    id: 'moderatorDiscussions',
    label: 'New moderator discussions in my groups',
    description: 'A moderator publishes a discussion your group can see.',
    roles: [care],
    events: ['MODERATOR_DISCUSSION'],
  },
  {
    id: 'communityMembership',
    label: 'Changes to my community group',
    description: 'The clinic changes your primary community group.',
    roles: [care],
    defaults: [care],
    events: ['COHORT_CHANGED'],
  },
  {
    id: 'welcome',
    label: 'Welcome email',
    description: 'Your care partner account is ready after registration.',
    roles: [care],
    events: ['WELCOME'],
  },
] as const satisfies readonly EventRule[];

type CoveredEvent = (typeof rules)[number]['events'][number];
// The lookup accepts only registered events, so a new ActivityKind needs a rule.
const rulesByEvent = new Map<CoveredEvent, EventRule>();
for (const rule of rules) {
  for (const event of rule.events) {
    if (rulesByEvent.has(event))
      throw new Error(`Duplicate email policy for ${event}`);
    rulesByEvent.set(event, rule);
  }
}

function availableFor(rule: EventRule, role: string) {
  return rule.roles.some((allowed) => allowed === role);
}

function defaultEnabled(rule: EventRule, role: string) {
  return (
    rule.required === true ||
    Boolean(rule.defaults?.some((value) => value === role))
  );
}

function enabled(rule: EventRule, role: string, stored: string[] | null) {
  if (rule.required || stored === null) return defaultEnabled(rule, role);
  return (
    stored.includes(rule.id) ||
    (role === care &&
      ['publicReplies', 'privateMessages'].includes(rule.id) &&
      stored.includes('replies')) ||
    (role !== care && stored.includes('staffActivity'))
  );
}

export function getEmailPreferences(role: string, stored: string[] | null) {
  return rules
    .filter((rule) => availableFor(rule, role))
    .map((rule: EventRule) => ({
      id: rule.id,
      label: rule.label,
      description: rule.description,
      required: rule.required === true,
      defaultEnabled: defaultEnabled(rule, role),
      enabled: enabled(rule, role, stored),
    }));
}

export function emailPreferenceAllows(
  kind: ActivityKind,
  role: string,
  stored: string[] | null,
): boolean {
  const rule = rulesByEvent.get(kind);
  return Boolean(
    rule && availableFor(rule, role) && enabled(rule, role, stored),
  );
}
