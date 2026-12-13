import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  activities,
  type ActivityKind,
} from '../src/services/activityDefinitions.js';
import {
  emailPreferenceAllows,
  getEmailPreferences,
} from '../src/services/emailPreferences.js';

const roles = ['CARE_PARTNER', 'CLINICIAN_MODERATOR', 'SYSTEM_ADMIN'] as const;

test('every notification can be emailed to an eligible role and required email survives opt-out', () => {
  const selections = roles.map((role) => ({
    role,
    enabled: getEmailPreferences(role, null)
      .filter((option) => !option.required)
      .map((option) => option.id),
  }));
  for (const kind of Object.keys(activities) as ActivityKind[])
    assert.ok(
      selections.some(({ role, enabled }) =>
        emailPreferenceAllows(kind, role, enabled),
      ),
      kind,
    );

  for (const role of roles)
    assert.ok(emailPreferenceAllows('PASSWORD_CHANGED', role, []));

  assert.ok(
    emailPreferenceAllows('ADMIN_ACCOUNT_SECURITY', 'SYSTEM_ADMIN', []),
  );
  assert.ok(
    emailPreferenceAllows('ADMIN_EMAIL_DELIVERY_FAILED', 'SYSTEM_ADMIN', []),
  );
  assert.ok(
    emailPreferenceAllows(
      'CLINICAL_FOLLOWUP_REQUIRED',
      'CLINICIAN_MODERATOR',
      [],
    ),
  );
  assert.ok(
    emailPreferenceAllows('POST_CLINICAL_FOLLOWUP', 'CARE_PARTNER', []),
  );
  assert.ok(
    !emailPreferenceAllows('ADMIN_ACCOUNT_SECURITY', 'CLINICIAN_MODERATOR', [
      'staffActivity',
    ]),
  );
  assert.ok(
    !emailPreferenceAllows('POST_REVIEW_REQUIRED', 'SYSTEM_ADMIN', [
      'staffActivity',
    ]),
  );
  assert.ok(
    !emailPreferenceAllows('PRIVATE_MESSAGE', 'SYSTEM_ADMIN', [
      'staffActivity',
    ]),
  );
});

test('legacy settings preserve choices and separate public and private replies on the next save', () => {
  assert.ok(emailPreferenceAllows('POST_REPLY', 'CARE_PARTNER', ['replies']));
  assert.ok(
    emailPreferenceAllows('PRIVATE_REPLY', 'CARE_PARTNER', ['replies']),
  );
  assert.ok(
    emailPreferenceAllows('POST_REPLY', 'CARE_PARTNER', ['publicReplies']),
  );
  assert.ok(
    !emailPreferenceAllows('PRIVATE_REPLY', 'CARE_PARTNER', ['publicReplies']),
  );
  assert.ok(
    emailPreferenceAllows('ADMIN_GUIDE_PUBLISHED', 'SYSTEM_ADMIN', [
      'staffActivity',
    ]),
  );
  assert.ok(
    !emailPreferenceAllows('ADMIN_GUIDE_PUBLISHED', 'SYSTEM_ADMIN', null),
  );
  assert.ok(!emailPreferenceAllows('ADMIN_CONSOLE_ACTION', 'SYSTEM_ADMIN', []));
  assert.ok(
    emailPreferenceAllows('ADMIN_CONSOLE_ACTION', 'SYSTEM_ADMIN', null),
  );
});
