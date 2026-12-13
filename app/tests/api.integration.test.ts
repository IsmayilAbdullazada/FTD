import { readFile } from 'node:fs/promises';
import bcrypt from 'bcryptjs';
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import { app } from '../src/app.js';
import { pool } from '../src/config/db.js';

let server: Server;
let baseUrl = '';
let careToken = '';
let clinicianToken = '';
let adminToken = '';
let postId = '';
let originalPasswords: Array<{ id: string; password_hash: string }> = [];
const cleanup: Array<() => Promise<unknown>> = [];

async function request(path: string, init: RequestInit = {}) {
  const response = await fetch(baseUrl + path, init);
  const body = await response.json().catch(() => ({}));
  return { status: response.status, body, headers: response.headers };
}
const json = (
  token: string | undefined,
  body: unknown,
  method = 'POST',
): RequestInit => ({
  method,
  headers: {
    'content-type': 'application/json',
    ...(token ? { cookie: token, origin: 'http://localhost:5173' } : {}),
  },
  body: JSON.stringify(body),
});

before(async () => {
  await pool.query(
    "INSERT INTO policy_acknowledgments(user_id,policy_type,policy_version) VALUES('user-care-1','community_guidelines','1.0') ON CONFLICT DO NOTHING",
  );
  originalPasswords = (
    await pool.query(
      'SELECT id,password_hash FROM users WHERE id=ANY($1::text[])',
      [['user-care-1', 'user-clinician-1', 'user-admin-1']],
    )
  ).rows;
  await pool.query(
    'UPDATE users SET password_hash=$1 WHERE id=ANY($2::text[])',
    [
      await bcrypt.hash('Hopkins2026!', 12),
      ['user-care-1', 'user-clinician-1', 'user-admin-1'],
    ],
  );
  server = app.listen(0, '127.0.0.1');
  await new Promise<void>((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

after(async () => {
  if (postId) await pool.query('DELETE FROM posts WHERE id=$1', [postId]);
  for (const task of cleanup.reverse()) await task();
  await pool.query(
    `DELETE FROM private_messages WHERE content='Secure sender identity check.'`,
  );
  await new Promise<void>((resolve, reject) =>
    server.close((error) => (error ? reject(error) : resolve())),
  );
  for (const row of originalPasswords)
    await pool.query('UPDATE users SET password_hash=$1 WHERE id=$2', [
      row.password_hash,
      row.id,
    ]);
  await pool.end();
});

test('health reports the PostgreSQL connection and protected APIs reject anonymous requests', async () => {
  assert.equal((await request('/api/v1/health')).status, 200);
  assert.equal((await request('/api/v1/users/me')).status, 401);
  assert.equal(
    (
      await request('/api/v1/health', {
        headers: { origin: 'https://attacker.invalid' },
      })
    ).status,
    403,
  );
});

test('care partner and clinician authenticate with the frontend contract', async () => {
  const care = await request(
    '/api/v1/auth/login',
    json(undefined, {
      identifier: 'sarah.smith@example.com',
      password: 'Hopkins2026!',
    }),
  );
  const clinician = await request(
    '/api/v1/auth/login',
    json(undefined, {
      identifier: 'sgulyan1@jhmi.edu',
      password: 'Hopkins2026!',
    }),
  );
  assert.equal(care.status, 200);
  assert.equal(clinician.status, 200);
  assert.match(
    care.headers.get('set-cookie') ?? '',
    /^jh_session=.*HttpOnly.*SameSite=Strict/i,
  );
  careToken = care.headers.get('set-cookie')!.split(';')[0];
  clinicianToken = clinician.headers.get('set-cookie')!.split(';')[0];
  assert.equal(care.body.user.role, 'CARE_PARTNER');
  assert.equal(clinician.body.user.role, 'CLINICIAN_MODERATOR');
  const admin = await request(
    '/api/v1/auth/login',
    json(undefined, {
      identifier: 'cs-admin@cs.jhu.edu',
      password: 'Hopkins2026!',
    }),
  );
  assert.equal(admin.status, 200);
  adminToken = admin.headers.get('set-cookie')!.split(';')[0];
});

test('logout clears the HttpOnly session cookie', async () => {
  const login = await request(
    '/api/v1/auth/login',
    json(undefined, {
      identifier: 'sarah.smith@example.com',
      password: 'Hopkins2026!',
      rememberMe: true,
    }),
  );
  const sessionCookie = (login.headers.get('set-cookie') ?? '').split(';')[0];
  assert.ok(sessionCookie.startsWith('jh_session='));
  assert.equal(
    (
      await request('/api/v1/users/me', {
        headers: { cookie: sessionCookie },
      })
    ).status,
    200,
  );
  assert.equal(
    (
      await request('/api/v1/auth/logout', {
        method: 'POST',
        headers: { cookie: sessionCookie },
      })
    ).status,
    403,
  );
  const logout = await request('/api/v1/auth/logout', {
    method: 'POST',
    headers: { cookie: sessionCookie, origin: 'http://localhost:5173' },
  });
  assert.equal(logout.status, 200);
  assert.match(logout.headers.get('set-cookie') ?? '', /jh_session=;/);
  assert.equal(
    (await request('/api/v1/users/me', { headers: { cookie: sessionCookie } }))
      .status,
    401,
  );
  const renewed = await request(
    '/api/v1/auth/login',
    json(undefined, {
      identifier: 'sarah.smith@example.com',
      password: 'Hopkins2026!',
    }),
  );
  careToken = renewed.headers.get('set-cookie')!.split(';')[0];
});

test('condition and cohort boundaries apply to direct access, interactions, and search', async () => {
  const hiddenCohortId = 'security-hidden-cohort-post';
  const hiddenConditionId = 'security-hidden-condition-post';
  await pool.query(
    `INSERT INTO posts(id,author_id,title,raw_content,sanitized_content,status,condition)
     VALUES
       ($1,'user-clinician-1','Quasar cohort boundary','Quasar eastern-only security content.','Quasar eastern-only security content.','APPROVED','FTD'),
       ($2,'user-clinician-1','Nebula condition boundary','Nebula AD-only security content.','Nebula AD-only security content.','APPROVED','AD')
     ON CONFLICT(id) DO UPDATE SET title=EXCLUDED.title,status='APPROVED'`,
    [hiddenCohortId, hiddenConditionId],
  );
  await pool.query(
    `INSERT INTO post_groups(post_id,cohort_id) VALUES($1,'group-eastern-maryland'),($2,'group-general')
     ON CONFLICT DO NOTHING`,
    [hiddenCohortId, hiddenConditionId],
  );
  try {
    const careHeaders = { cookie: careToken, origin: 'http://localhost:5173' };
    assert.equal(
      (
        await request(`/api/v1/posts/${hiddenCohortId}`, {
          headers: careHeaders,
        })
      ).status,
      404,
    );
    assert.equal(
      (
        await request(
          `/api/v1/posts/${hiddenCohortId}/comments`,
          json(careToken, { content: 'This must not be accepted.' }),
        )
      ).status,
      404,
    );
    assert.equal(
      (
        await request(
          `/api/v1/posts/${hiddenCohortId}/upvote`,
          json(careToken, {}),
        )
      ).status,
      404,
    );
    assert.equal(
      (
        await request(`/api/v1/posts/${hiddenConditionId}`, {
          headers: careHeaders,
        })
      ).status,
      404,
    );

    const feed = await request('/api/v1/posts', { headers: careHeaders });
    assert.ok(
      !feed.body.posts.some((post: any) =>
        [hiddenCohortId, hiddenConditionId].includes(post.id),
      ),
    );
    const matches = await request(
      '/api/v1/deflection/discussions',
      json(careToken, { title: 'Quasar', content: 'security' }),
    );
    assert.deepEqual(matches.body.matches, []);
    const poolResult = await request('/api/v1/deflection/discussions-pool', {
      headers: careHeaders,
    });
    assert.ok(
      !poolResult.body.pool.some((post: any) =>
        [hiddenCohortId, hiddenConditionId].includes(post.id),
      ),
    );
    assert.equal(
      (
        await request(`/api/v1/posts/${hiddenCohortId}`, {
          headers: { cookie: clinicianToken, origin: 'http://localhost:5173' },
        })
      ).status,
      200,
    );
  } finally {
    await pool.query(`DELETE FROM posts WHERE id=ANY($1::text[])`, [
      [hiddenCohortId, hiddenConditionId],
    ]);
  }
});

test('JWT identity overrides forged user IDs through posting, moderation, and messaging', async () => {
  const created = await request(
    '/api/v1/posts',
    json(careToken, {
      title: 'Safety',
      topic: 'Safety',
      content:
        "Does this PostgreSQL moderation workflow persist correctly? Contact test.person@example.com about a 25 mg dose. <script>alert('unsafe')</script>",
      targetCohortId: 'group-general',
      condition: 'AD',
      authorId: 'user-clinician-1',
    }),
  );
  assert.equal(created.status, 201);
  postId = created.body.postId;
  assert.equal(created.body.status, 'PENDING_MODERATION');
  assert.equal(created.body.hasPhiAlerts, true);
  assert.ok(created.body.phiAlertsCount > 0);
  assert.equal(
    (
      await request('/api/v1/moderation/queue', {
        headers: { cookie: careToken, origin: 'http://localhost:5173' },
      })
    ).status,
    403,
  );

  const queue = await request('/api/v1/moderation/queue', {
    headers: { cookie: clinicianToken, origin: 'http://localhost:5173' },
  });
  const post = queue.body.items.find((item: any) => item.id === postId);
  assert.equal(post.author.userId, 'user-care-1');
  assert.equal(post.condition, 'FTD');
  assert.equal(post.isUrgentClinical, true);
  assert.ok(post.phiAlerts.some((alert: any) => alert.type === 'EMAIL'));
  assert.ok(post.rawContent.includes('<script>')); // Plain text is preserved; React escapes it.
  const approval = await request(
    '/api/v1/moderation/action',
    json(clinicianToken, {
      entityId: post.id,
      entityType: 'POST',
      action: 'APPROVE',
      assignedGroupIds: ['group-general'],
      sanitizedContent:
        'Does this PostgreSQL moderation workflow persist correctly?',
    }),
  );
  assert.equal(approval.body.newEntityStatus, 'APPROVED');

  const comment = await request(
    `/api/v1/posts/${postId}/comments`,
    json(careToken, {
      content: 'Nested workflow test reply.',
      authorId: 'user-clinician-1',
    }),
  );
  assert.equal(comment.body.comment.author.userId, 'user-care-1');
  assert.equal(comment.body.comment.status, 'PENDING_MODERATION');
  const secondQueue = await request('/api/v1/moderation/queue', {
    headers: { cookie: clinicianToken, origin: 'http://localhost:5173' },
  });
  const reply = secondQueue.body.items.find(
    (item: any) => item.id === comment.body.comment.id,
  );
  const replyApproval = await request(
    '/api/v1/moderation/action',
    json(clinicianToken, {
      entityId: reply.id,
      entityType: 'COMMENT',
      action: 'APPROVE',
      sanitizedContent: reply.rawContent,
    }),
  );
  assert.equal(replyApproval.body.newEntityStatus, 'APPROVED');

  const details = await request(
    `/api/v1/posts/${postId}?role=SYSTEM_ADMIN&userId=user-clinician-1`,
    { headers: { cookie: careToken, origin: 'http://localhost:5173' } },
  );
  assert.equal(details.body.comments.length, 1);
  assert.equal(details.body.post.rawContent, undefined);

  const message = await request(
    '/api/v1/chat/private',
    json(careToken, {
      carePartnerId: 'user-care-1',
      senderId: 'user-clinician-1',
      content: 'Secure sender identity check.',
      recipientId: 'user-clinician-1',
    }),
  );
  assert.equal(message.body.senderId, 'user-care-1');
  const legacyInbox = await request(
    '/api/v1/chat/private?caregiverId=user-care-1',
    { headers: { cookie: careToken } },
  );
  assert.equal(legacyInbox.status, 200);
  const inbox = await request(
    '/api/v1/chat/private?carePartnerId=user-care-1',
    {
      headers: { cookie: clinicianToken },
    },
  );
  assert.equal(
    inbox.body.messages.find(
      (entry: { id: string }) => entry.id === message.body.id,
    ).read,
    true,
  );
  const persisted = await pool.query(
    'SELECT read_at FROM private_messages WHERE id=$1',
    [message.body.id],
  );
  assert.ok(persisted.rows[0].read_at);
  assert.ok(
    (
      await pool.query(
        "SELECT 1 FROM notifications WHERE recipient_user_id='user-clinician-1' AND type='DIRECT_CHAT'",
      )
    ).rowCount,
  );
});

test('private staff notes can publish and care-partner edits return content to moderation', async () => {
  const created = await request(
    '/api/v1/posts',
    json(careToken, {
      title: 'Behavior management',
      topic: 'Behavior management',
      content: 'This discussion verifies secure editing transitions.',
      targetCohortId: 'group-general',
    }),
  );
  const transitionPostId = created.body.postId;
  try {
    const note = await request(
      `/api/v1/posts/${transitionPostId}/private-note`,
      json(clinicianToken, {
        message: 'Reviewed through the integration workflow.',
        action: 'PUBLISH',
      }),
    );
    assert.equal(note.status, 201);
    assert.equal(note.body.success, true);
    assert.equal(note.body.postStatus, 'APPROVED');
    assert.equal(note.body.notes.length, 1);

    const ownerView = await request(`/api/v1/posts/${transitionPostId}`, {
      headers: { cookie: careToken, origin: 'http://localhost:5173' },
    });
    assert.equal(ownerView.body.post.moderatorPrivateNotes.length, 1);
    const reply = await request(
      `/api/v1/posts/${transitionPostId}/private-note`,
      json(careToken, {
        message: 'Private owner reply',
        action: 'KEEP_PENDING',
      }),
    );
    assert.equal(reply.status, 201);
    const escalation = await request(
      `/api/v1/posts/${transitionPostId}/private-note`,
      json(careToken, { message: 'Forbidden publish', action: 'PUBLISH' }),
    );
    assert.equal(escalation.status, 403);
    const edited = await request(
      `/api/v1/posts/${transitionPostId}`,
      json(
        careToken,
        { content: 'This edited discussion requires moderation again.' },
        'PUT',
      ),
    );
    assert.equal(edited.status, 200);
    assert.equal(edited.body.post.status, 'PENDING_MODERATION');

    const forbiddenMove = await request(
      `/api/v1/posts/${transitionPostId}`,
      json(careToken, { targetCohortId: 'group-eastern-maryland' }, 'PUT'),
    );
    assert.equal(forbiddenMove.status, 403);
  } finally {
    await pool.query('DELETE FROM posts WHERE id=$1', [transitionPostId]);
  }
});

test('frontend collection endpoints return their expected top-level shapes', async () => {
  const headers = { cookie: careToken, origin: 'http://localhost:5173' };
  const [me, cohorts, feed, resources, notifications] = await Promise.all([
    request('/api/v1/users/me', { headers }),
    request('/api/v1/cohorts?role=SYSTEM_ADMIN&userId=user-clinician-1', {
      headers,
    }),
    request('/api/v1/posts?role=SYSTEM_ADMIN&userId=user-clinician-1', {
      headers,
    }),
    request('/api/v1/resources?userId=user-care-2', { headers }),
    request('/api/v1/notifications?userId=user-care-2', { headers }),
  ]);
  assert.equal(me.body.user.id, 'user-care-1');
  assert.ok(Array.isArray(cohorts.body));
  assert.ok(feed.body.posts.some((post: any) => post.id === postId));
  assert.ok(Array.isArray(resources.body));
  assert.ok(Array.isArray(notifications.body.messages));
});

test('staff content, invitation, guide retrieval, and admin contracts use PostgreSQL', async () => {
  const missingSource = await request(
    '/api/v1/resources',
    json(clinicianToken, {
      title: 'No source resource',
      summary: 'Should not be published.',
      contentBody: 'A source URL or PDF is required.',
      category: 'DAILY_CARE',
      diseaseDomain: 'FTD',
    }),
  );
  assert.equal(missingSource.status, 400);

  const unsafeResource = await request(
    '/api/v1/resources',
    json(clinicianToken, {
      title: 'Unsafe resource URL',
      summary: 'This request must be rejected.',
      contentBody: 'The URL protocol is not safe for browser navigation.',
      category: 'DAILY_CARE',
      diseaseDomain: 'FTD',
      externalUrl: 'javascript:alert(1)',
    }),
  );
  assert.equal(unsafeResource.status, 400);

  const invalidPdfForm = new FormData();
  invalidPdfForm.append(
    'file',
    new Blob(['This is not a PDF document.'], { type: 'application/pdf' }),
    'invalid.pdf',
  );
  const invalidPdf = await request('/api/v1/chatbot/extract-pdf', {
    method: 'POST',
    headers: { cookie: clinicianToken, origin: 'http://localhost:5173' },
    body: invalidPdfForm,
  });
  assert.equal(invalidPdf.status, 400);

  const resource = await request(
    '/api/v1/resources',
    json(clinicianToken, {
      title: 'Integration resource',
      externalUrl: 'https://example.org/care-guide',
      summary: 'Database-backed resource contract.',
      contentBody:
        'A unique integration phrase about structured evening routines.',
      category: 'DAILY_CARE',
      diseaseDomain: 'FTD',
    }),
  );
  assert.equal(resource.status, 201);
  cleanup.push(() =>
    pool.query('DELETE FROM resources WHERE id=$1', [resource.body.id]),
  );

  const update = await request(
    '/api/v1/updates',
    json(clinicianToken, {
      title: 'Integration update',
      summary: 'Update summary',
      body: 'Update body',
      category: 'ANNOUNCEMENT',
      condition: 'BOTH',
    }),
  );
  assert.equal(update.status, 201);
  cleanup.push(() =>
    pool.query('DELETE FROM clinic_updates WHERE id=$1', [update.body.id]),
  );

  const event = await request(
    '/api/v1/events',
    json(clinicianToken, {
      title: 'Integration event',
      type: 'SUPPORT_GROUP',
      startsAt: '2027-01-15T18:00:00Z',
      location: 'Test room',
      condition: 'FTD',
    }),
  );
  assert.equal(event.status, 201);
  cleanup.push(() =>
    pool.query('DELETE FROM calendar_events WHERE id=$1', [event.body.id]),
  );

  const invitation = await request(
    '/api/v1/auth/invitations',
    json(clinicianToken, {
      email: 'integration.invite@example.com',
      firstName: 'Integration',
      lastName: 'Invite',
      primaryCohortSlug: 'central-maryland',
      condition: 'FTD',
    }),
  );
  assert.equal(invitation.status, 201);
  assert.equal(
    (
      await request(
        `/api/v1/auth/invitations/${encodeURIComponent(invitation.body.inviteToken)}`,
      )
    ).status,
    200,
  );
  assert.equal(invitation.body.previewUrl, undefined);
  const revokeUrl = `/api/v1/auth/invitations/${invitation.body.invitationId}/revoke`;
  assert.equal((await request(revokeUrl, json(careToken, {}))).status, 403);
  assert.equal(
    (await request(revokeUrl, json(clinicianToken, {}))).status,
    200,
  );
  const inviteUrl = `/api/v1/auth/invitations/${encodeURIComponent(invitation.body.inviteToken)}`;
  assert.equal((await request(inviteUrl)).status, 404);
  assert.equal(
    (
      await pool.query('SELECT status FROM invitations WHERE id=$1', [
        invitation.body.invitationId,
      ])
    ).rows[0].status,
    'REVOKED',
  );
  await pool.query(
    "UPDATE invitations SET status='DISPATCHED',expires_at=NOW()-INTERVAL '1 minute' WHERE id=$1",
    [invitation.body.invitationId],
  );
  assert.equal((await request(inviteUrl)).status, 404);
  assert.equal(
    (
      await pool.query('SELECT status FROM invitations WHERE id=$1', [
        invitation.body.invitationId,
      ])
    ).rows[0].status,
    'EXPIRED',
  );

  cleanup.push(() =>
    pool.query('DELETE FROM invitations WHERE email=$1', [
      'integration.invite@example.com',
    ]),
  );
  cleanup.push(() =>
    pool.query('DELETE FROM email_outbox WHERE recipient=$1', [
      'integration.invite@example.com',
    ]),
  );

  const guide = await request(
    '/api/v1/chatbot/guides',
    json(clinicianToken, {
      title: 'Integration guide',
      description: 'A practical guide to supporting familiar daily routines.',
      condition: 'FTD',
      fileName: 'integration.pdf',
      content:
        'Structured evening routines can reduce avoidable transitions and distress.',
      pages: [
        {
          pageNumber: 1,
          text: 'Structured evening routines can reduce avoidable transitions and distress.',
        },
      ],
      status: 'DRAFT',
      uploadedBy: 'forged-user',
      uploadedByName: 'Forged User',
    }),
  );
  assert.equal(guide.status, 201);
  cleanup.push(() =>
    pool.query('DELETE FROM chatbot_guides WHERE id=$1', [guide.body.id]),
  );
  const approved = await request(
    `/api/v1/chatbot/guides/${guide.body.id}/approve`,
    json(clinicianToken, {}, 'PATCH'),
  );
  assert.equal(approved.body.guide.status, 'APPROVED');
  const knowledge = await request(
    '/api/v1/knowledge/chat',
    json(careToken, { query: 'structured evening routines' }),
  );
  assert.ok(
    knowledge.body.citedResources.some(
      (item: any) => item.id === guide.body.id,
    ),
  );

  const status = await request('/api/v1/admin/database-status', {
    headers: { cookie: adminToken, origin: 'http://localhost:5173' },
  });
  assert.equal(status.status, 200);
  assert.equal(typeof status.body.counts.users, 'number');
  assert.equal(
    (
      await request(
        '/api/v1/admin/reset-database',
        json(adminToken, { mode: 'clean' }),
      )
    ).status,
    404,
  );
});

test('password reset does not expose credentials or persist email bodies', async () => {
  const known = await request(
    '/api/v1/auth/forgot-password',
    json(undefined, { email: 'sarah.smith@example.com' }),
  );
  const unknown = await request(
    '/api/v1/auth/forgot-password',
    json(undefined, { email: 'absent@example.com' }),
  );
  assert.equal(known.status, 200);
  assert.equal(unknown.status, 200);
  assert.equal(known.body.message, unknown.body.message);
  assert.equal(known.body.resetToken, undefined);
  assert.equal(known.body.testCode, undefined);
  assert.equal(known.body.previewUrl, undefined);
  const outbox = await pool.query(
    'SELECT text_body,html_body FROM email_outbox WHERE recipient=$1',
    ['sarah.smith@example.com'],
  );
  assert.ok(
    outbox.rows.every((row) => row.text_body === '[Content not retained]'),
  );
  cleanup.push(() =>
    pool.query('DELETE FROM password_resets WHERE user_id=$1', ['user-care-1']),
  );
  cleanup.push(() =>
    pool.query('DELETE FROM email_outbox WHERE recipient=$1', [
      'sarah.smith@example.com',
    ]),
  );
});

test('collection pagination bounds results, preserves totals, and rejects invalid pages', async () => {
  const headers = { cookie: clinicianToken, origin: 'http://localhost:5173' };
  const ids = ['pagination-post-a', 'pagination-post-b', 'pagination-post-c'];
  try {
    for (const id of ids) {
      await pool.query(
        `INSERT INTO posts(id,author_id,title,raw_content,sanitized_content,status,condition)
        VALUES($1,'user-care-1','Pagination fixture','Fixture content','Fixture content','PENDING_MODERATION','FTD')`,
        [id],
      );
    }
    const firstPosts = await request(
      '/api/v1/posts?status=PENDING_MODERATION&search=Pagination%20fixture&pageSize=1&page=1',
      { headers },
    );
    const secondPosts = await request(
      '/api/v1/posts?status=PENDING_MODERATION&search=Pagination%20fixture&pageSize=1&page=2',
      { headers },
    );
    assert.equal(firstPosts.body.total, 3);
    assert.equal(secondPosts.body.total, 3);
    assert.equal(firstPosts.body.posts.length, 1);
    assert.notEqual(firstPosts.body.posts[0].id, secondPosts.body.posts[0].id);
    const adQueue = await request('/api/v1/moderation/queue?condition=AD', {
      headers,
    });
    assert.ok(
      adQueue.body.items.every(
        (item: { condition: string }) => item.condition !== 'FTD',
      ),
    );
    const queue = await request('/api/v1/moderation/queue?pageSize=1', {
      headers,
    });
    assert.equal(queue.status, 200);
    assert.equal(queue.body.items.length, 1);
    assert.ok(queue.body.totalPending >= 3);
    const next = await request('/api/v1/moderation/queue?pageSize=1&page=2', {
      headers,
    });
    assert.notEqual(queue.body.items[0].id, next.body.items[0].id);
    const empty = await request('/api/v1/posts?pageSize=1&page=999999', {
      headers,
    });
    assert.equal(empty.status, 200);
    assert.deepEqual(empty.body.posts, []);
    assert.equal(empty.body.pagination.pageSize, 1);
    for (const endpoint of [
      '/api/v1/posts',
      '/api/v1/moderation/queue',
      '/api/v1/chat/private',
    ]) {
      assert.equal(
        (await request(`${endpoint}?page=0`, { headers })).status,
        400,
      );
      const bounded = await request(`${endpoint}?pageSize=9999`, { headers });
      assert.equal(bounded.body.pagination.pageSize, 100);
    }
  } finally {
    await pool.query('DELETE FROM posts WHERE id=ANY($1::text[])', [ids]);
  }
});

test('knowledge rejects missing text and health is exempt from throttling', async () => {
  for (const endpoint of ['chat', 'deflect'])
    assert.equal(
      (await request(`/api/v1/knowledge/${endpoint}`, json(clinicianToken, {})))
        .status,
      400,
    );
  for (let index = 0; index < 110; index++)
    assert.equal((await request('/api/v1/health')).status, 200);
});

test('request errors, protected PDF parsing, and inactive guide edits preserve security contracts', async () => {
  const headers = {
    cookie: clinicianToken,
    origin: 'http://localhost:5173',
    'content-type': 'application/json',
  };
  assert.equal(
    (
      await request('/api/v1/chatbot/extract-pdf', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: '{',
      })
    ).status,
    401,
  );
  const malformed = await request('/api/v1/posts', {
    method: 'POST',
    headers,
    body: '{',
  });
  assert.equal(malformed.status, 400);
  assert.ok(malformed.body.requestId);
  assert.equal(
    (
      await request('/api/v1/posts', {
        method: 'POST',
        headers,
        body: JSON.stringify({ content: 'x'.repeat(1024 * 1024 + 1) }),
      })
    ).status,
    413,
  );
  const cohort = {
    name: 'Duplicate fixture',
    slug: 'duplicate-fixture',
    description: 'Fixture description',
    geographicRegion: 'Test',
  };
  const created = await request(
    '/api/v1/cohorts',
    json(clinicianToken, cohort),
  );
  assert.equal(created.status, 201);
  try {
    assert.equal(
      (await request('/api/v1/cohorts', json(clinicianToken, cohort))).status,
      409,
    );
  } finally {
    await pool.query('DELETE FROM cohorts WHERE slug=$1', [cohort.slug]);
  }
  const guide = await request(
    '/api/v1/chatbot/guides',
    json(clinicianToken, {
      title: 'Inactive guide fixture',
      description: 'A practical guide to supporting familiar daily routines.',
      condition: 'FTD',
      fileName: 'inactive.pdf',
      content: 'This is a test guide.',
      isActive: false,
    }),
  );
  assert.equal(guide.status, 201);
  try {
    const edited = await request(
      '/api/v1/chatbot/guides/' + guide.body.id,
      json(clinicianToken, { title: 'Renamed inactive guide' }, 'PUT'),
    );
    assert.equal(edited.status, 200);
    assert.equal(edited.body.guide.isActive, false);
  } finally {
    await pool.query('DELETE FROM chatbot_guides WHERE id=$1', [guide.body.id]);
  }
});

test('private replies cannot publish rejected posts or bypass audit recording', async () => {
  const id = 'security-rejected-private-note';
  await pool.query(
    "INSERT INTO posts(id,author_id,title,raw_content,sanitized_content,status) VALUES($1,'user-care-1','Rejected fixture','Fixture content','Fixture content','REJECTED')",
    [id],
  );
  try {
    const denied = await request(
      `/api/v1/posts/${id}/private-note`,
      json(clinicianToken, {
        message: 'This must not publish',
        action: 'PUBLISH',
      }),
    );
    assert.equal(denied.status, 409);
    const post = (
      await pool.query('SELECT status FROM posts WHERE id=$1', [id])
    ).rows[0];
    assert.equal(post.status, 'REJECTED');
    assert.equal(
      (
        await pool.query(
          'SELECT 1 FROM moderator_private_notes WHERE post_id=$1',
          [id],
        )
      ).rowCount,
      0,
    );
    await pool.query(
      "UPDATE posts SET status='PENDING_MODERATION' WHERE id=$1",
      [id],
    );
    assert.equal(
      (
        await request(
          `/api/v1/posts/${id}/private-note`,
          json(clinicianToken, {
            message: 'Reviewed and published',
            action: 'PUBLISH',
          }),
        )
      ).status,
      201,
    );
    assert.equal(
      (
        await pool.query(
          "SELECT 1 FROM moderation_audit WHERE entity_id=$1 AND action_taken='APPROVE'",
          [id],
        )
      ).rowCount,
      1,
    );
  } finally {
    await pool.query('DELETE FROM moderation_audit WHERE entity_id=$1', [id]);
    await pool.query('DELETE FROM posts WHERE id=$1', [id]);
  }
});

test('topic migration preserves legacy headlines and backfills matching categories', async () => {
  const migration = await readFile(
    new URL('../src/db/migrations/018_discussion_topics.sql', import.meta.url),
    'utf8',
  );
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('CREATE TEMP TABLE posts (title TEXT NOT NULL)');
    await client.query(
      "INSERT INTO posts(title) VALUES ('Therapist'), ('A previous custom headline')",
    );
    await client.query(migration);
    const { rows } = await client.query(
      'SELECT title, topic FROM posts ORDER BY title',
    );
    assert.deepEqual(rows, [
      { title: 'A previous custom headline', topic: 'Other' },
      { title: 'Therapist', topic: 'Therapist' },
    ]);
  } finally {
    await client.query('ROLLBACK');
    client.release();
  }
});

test('discussion creation requires a headline and a separate valid topic', async () => {
  const draft = {
    title: 'How can I make the house safer?',
    content: 'This question tests discussion topic validation.',
    targetCohortId: 'group-general',
  };
  for (const invalid of [
    draft,
    { ...draft, topic: 'Unlisted category' },
    { ...draft, title: '  ', topic: 'Safety' },
  ]) {
    assert.equal(
      (await request('/api/v1/posts', json(careToken, invalid))).status,
      400,
    );
  }
  const created = await request(
    '/api/v1/posts',
    json(careToken, { ...draft, topic: 'Safety' }),
  );
  assert.equal(created.status, 201);
  const id = created.body.postId;
  cleanup.push(() => pool.query('DELETE FROM posts WHERE id=$1', [id]));
  const result = await request(`/api/v1/posts/${id}`, {
    headers: { cookie: careToken, origin: 'http://localhost:5173' },
  });
  assert.equal(result.body.post.title, draft.title);
  assert.equal(result.body.post.topic, 'Safety');
  assert.equal(result.body.post.status, 'PENDING_MODERATION');
});

test('clinicians can publish a separate headline and topic', async () => {
  const created = await request(
    '/api/v1/posts',
    json(clinicianToken, {
      title: 'Planning a routine around a new diagnosis',
      topic: 'Useful services',
      content: 'This is a clinician discussion topic test.',
      targetCohortId: 'group-general',
      condition: 'BOTH',
    }),
  );
  assert.equal(created.status, 201);
  cleanup.push(() =>
    pool.query('DELETE FROM posts WHERE id=$1', [created.body.postId]),
  );
  assert.equal(created.body.status, 'APPROVED');
  const result = await request('/api/v1/posts?search=Useful+services', {
    headers: { cookie: careToken, origin: 'http://localhost:5173' },
  });
  assert.ok(
    result.body.posts.some(
      (post: { id: string }) => post.id === created.body.postId,
    ),
  );
});

test('legacy headlines stay editable and topic-only edits preserve moderated text', async () => {
  const id = 'legacy-discussion-topic-fixture';
  await pool.query(
    `INSERT INTO posts(id,author_id,title,raw_content,sanitized_content,status,condition)
     VALUES($1,'user-care-1','Original custom title','Original raw discussion content',
       'Moderator-reviewed discussion content','APPROVED','FTD')`,
    [id],
  );
  cleanup.push(() => pool.query('DELETE FROM posts WHERE id=$1', [id]));
  const url = `/api/v1/posts/${id}`;
  const invalid = await request(
    url,
    json(clinicianToken, { topic: 'Unlisted category' }, 'PUT'),
  );
  assert.equal(invalid.status, 400);
  const recategorized = await request(
    url,
    json(clinicianToken, { topic: 'Safety' }, 'PUT'),
  );
  assert.equal(recategorized.status, 200);
  assert.equal(recategorized.body.post.topic, 'Safety');
  assert.equal(recategorized.body.post.title, 'Original custom title');
  assert.equal(
    recategorized.body.post.content,
    'Moderator-reviewed discussion content',
  );
  const renamed = await request(
    url,
    json(careToken, { title: 'A new custom headline' }, 'PUT'),
  );
  assert.equal(renamed.status, 200);
  assert.equal(renamed.body.post.title, 'A new custom headline');
  assert.equal(renamed.body.post.topic, 'Safety');
  assert.equal(renamed.body.post.status, 'PENDING_MODERATION');
});

test('moderators can change open-reply settings on open discussions', async () => {
  const result = await request(
    '/api/v1/posts',
    json(clinicianToken, {
      title: 'Other',
      topic: 'Other',
      content: 'A discussion for testing its reply policy.',
      targetCohortId: 'group-general',
    }),
  );
  assert.equal(result.status, 201);
  const id = result.body.postId;
  cleanup.push(async () => {
    await pool.query("DELETE FROM notifications WHERE context->>'postId'=$1", [
      id,
    ]);
    await pool.query('DELETE FROM posts WHERE id=$1', [id]);
  });

  const setPolicy = (
    allowUnmoderatedReplies: boolean,
    token = clinicianToken,
  ) =>
    request(
      `/api/v1/posts/${id}/unmoderated-replies`,
      json(token, { allowUnmoderatedReplies }, 'PUT'),
    );
  assert.equal((await setPolicy(true, careToken)).status, 403);
  assert.equal((await setPolicy(true)).body.post.allowUnmoderatedReplies, true);
  const reply = await request(
    `/api/v1/posts/${id}/comments`,
    json(careToken, { content: 'An open reply.' }),
  );
  assert.equal(reply.body.comment.status, 'APPROVED');
  assert.equal(
    (await setPolicy(false)).body.post.allowUnmoderatedReplies,
    false,
  );
  const close = await request(
    `/api/v1/posts/${id}/close`,
    json(clinicianToken, { isClosed: true }, 'PUT'),
  );
  assert.equal(close.status, 200);
  assert.equal((await setPolicy(true)).status, 409);
});
