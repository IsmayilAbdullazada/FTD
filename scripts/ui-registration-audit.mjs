import { chromium, firefox, webkit } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';
import path from 'node:path';
const base = process.env.AUDIT_BASE_URL || 'http://localhost:5173';
const engine = process.env.AUDIT_BROWSER || 'chromium';
const type = { chromium, firefox, webkit }[engine];
if (!type) throw Error('Choose chromium, firefox or webkit.');
const dir = path.join(
  process.env.AUDIT_OUTPUT_DIR || 'work/registration-audit',
  process.argv[2] || 'current',
  engine,
);
fs.mkdirSync(dir, { recursive: true });
const b = await type.launch({
  headless: true,
  ...(engine === 'chromium'
    ? {
        executablePath: process.env.AUDIT_CHROMIUM_PATH,
        args: ['--no-sandbox'],
      }
    : {}),
});
const allSizes = [
  [1920, 1080],
  [1440, 900],
  [1366, 768],
  [1280, 720],
  [1024, 768],
  [768, 1024],
  [430, 932],
  [390, 844],
  [360, 800],
  [320, 568],
  [844, 390],
  [568, 320],
];
const sizes = process.env.AUDIT_VIEWPORTS
  ? process.env.AUDIT_VIEWPORTS.split(',').map((size) =>
      size.split('x').map(Number),
    )
  : allSizes;
const modes = process.env.AUDIT_MODES
  ? process.env.AUDIT_MODES.split(',')
  : ['light', 'dark-large'];
let activePage;
const longEmail =
  'care.partner.' + 'a'.repeat(45) + '@' + 'd'.repeat(60) + '.audit.example';
const results = [];
const secret = 'Synthetic-registration-password';
const token = (letter) => letter.repeat(43);
function assert(value, message) {
  if (!value) throw Error(message);
}
async function waitGate(p, queue) {
  const end = Date.now() + 10000;
  while (!queue.length) {
    assert(Date.now() < end, 'Request not intercepted');
    await p.waitForTimeout(20);
  }
}
async function intact(locator, label) {
  const broken = await locator.evaluate((el) => {
    const out = [];
    const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walk.nextNode())) {
      for (const word of node.textContent.matchAll(
        /[A-Za-z]+(?:-[A-Za-z0-9]+)*/g,
      )) {
        if (word[0].length < 2) continue;
        const range = document.createRange();
        range.setStart(node, word.index);
        range.setEnd(node, word.index + word[0].length);
        const lines = new Set(
          [...range.getClientRects()]
            .filter((r) => r.width && r.height)
            .map((r) => Math.round(r.top)),
        );
        if (lines.size > 1) out.push(word[0]);
      }
    }
    return out;
  });
  assert(!broken.length, label + ' fragmented: ' + broken.join(','));
}
try {
  for (const mode of modes) {
    const c = await b.newContext({ reducedMotion: 'reduce' });
    await c.addInitScript((mode) => {
      localStorage.setItem('hpc_theme', mode === 'light' ? 'light' : 'dark');
      localStorage.setItem(
        'ftdcare-font-size',
        mode === 'light' ? '100' : '130',
      );
      localStorage.setItem('jh_companion_hint_dismissed', 'true');
    }, mode);
    const p = await c.newPage();
    activePage = p;
    if (process.env.AUDIT_DEBUG_EVENTS)
      await p.addInitScript(() => {
        window.registrationAuditEvents = [];
        for (const type of ['mousedown', 'mouseup', 'click'])
          document.addEventListener(
            type,
            (event) => {
              const button = event.target.closest?.('button');
              if (button)
                window.registrationAuditEvents.push({
                  type,
                  name: button.textContent.trim(),
                  x: event.clientX,
                  y: event.clientY,
                  scrollY,
                });
            },
            true,
          );
      });

    p.setDefaultTimeout(15000);
    await p.clock.install();
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    for (let index = 0; index < sizes.length; index++) {
      const [width, height] = sizes[index];
      const id = `${mode}-${width}x${height}`;
      await p.setViewportSize({ width, height });
      const checks = [];
      const s = {
        lookup: 'success',
        write: 'pending',
        lookups: 0,
        writes: 0,
        readGates: [],
        writeGates: [],
        signed: false,
        lastPayload: null,
        unexpected: [],
      };
      const condition = index % 2 ? 'AD' : 'FTD';
      function invitation(t) {
        return {
          email:
            t === token('L')
              ? longEmail
              : (t === token('B') ? 'newest' : 'invited') + '@audit.example',
          firstName: t === token('B') ? 'Newest' : 'Audit',
          lastName: 'Partner',
          condition,
          primaryCohortSlug: 'general-community',
        };
      }
      const user = {
        id: 'user-registration-ui',
        email: 'newest@audit.example',
        firstName: 'Newest',
        lastName: 'Partner',
        role: 'CARE_PARTNER',
        condition,
        anonymousHandle: 'User-123',
        badgeLabel: 'Care Partner',
        avatarColor: '#002D72',
      };
      await p.route('**/api/v1/**', async (r) => {
        const url = new URL(r.request().url());
        let status = 200,
          body = {};
        if (url.pathname.startsWith('/api/v1/auth/invitations/')) {
          s.lookups++;
          const t = decodeURIComponent(url.pathname.split('/').at(-1));
          if (s.lookup === 'pending')
            await new Promise((resolve) => s.readGates.push(resolve));
          if (s.lookup === 'offline') return r.abort('failed');
          status =
            s.lookup === 'failed'
              ? 503
              : ['expired', 'revoked', 'used'].includes(s.lookup)
                ? 404
                : 200;
          body =
            status === 200
              ? { valid: true, invitation: invitation(t) }
              : {
                  error:
                    status === 503
                      ? 'Invitation service temporarily unavailable. Please retry.'
                      : 'Invitation not found or expired',
                };
        } else if (url.pathname === '/api/v1/auth/register') {
          s.writes++;
          s.lastPayload = r.request().postDataJSON();
          if (s.write === 'pending')
            await new Promise((resolve) => s.writeGates.push(resolve));
          if (r.request().failure()) return;
          if (s.write === 'offline') return r.abort('failed');
          status =
            s.write === 'failed' ? 503 : s.write === 'conflict' ? 409 : 201;
          if (status === 201) s.signed = true;
          body =
            status === 201
              ? { success: true, user }
              : {
                  error:
                    status === 409
                      ? 'A record with that identifier already exists'
                      : 'Account setup temporarily unavailable. Please retry.',
                };
        } else if (url.pathname === '/api/v1/users/me') {
          status = s.signed ? 200 : 401;
          body = s.signed
            ? { user, allPersonas: [] }
            : { error: 'Not signed in' };
        } else if (url.pathname === '/api/v1/cohorts') body = [];
        else if (url.pathname === '/api/v1/notifications')
          body = { messages: [], unreadCount: 0 };
        else if (url.pathname === '/api/v1/posts')
          body = { total: 0, posts: [] };
        else if (url.pathname === '/api/v1/policies/status')
          body = {
            policyType: 'community_guidelines',
            currentVersion: '1.0',
            acknowledged: true,
            acknowledgedAt: new Date().toISOString(),
          };
        else {
          s.unexpected.push({
            method: r.request().method(),
            path: url.pathname,
          });
          status = 500;
          body = { error: 'Unmocked UI audit endpoint' };
        }
        try {
          await r.fulfill({
            status,
            contentType: 'application/json',
            body: JSON.stringify(body),
          });
        } catch (e) {
          if (!r.request().failure()) throw e;
        }
      });
      async function snap(name, axe = false) {
        await p.evaluate(() => document.fonts.ready);
        await p.waitForTimeout(150);
        const geometry = await p.evaluate(() => ({
          overflow: document.documentElement.scrollWidth > innerWidth + 1,
          brokenImages: [...document.images].filter(
            (i) => i.complete && !i.naturalWidth,
          ).length,
          font: parseFloat(getComputedStyle(document.documentElement).fontSize),
          dark: document.documentElement.classList.contains('dark'),
        }));
        assert(
          !geometry.overflow && !geometry.brokenImages,
          'Invalid geometry ' + name,
        );
        assert(
          Math.abs(geometry.font - (mode === 'light' ? 16 : 20.8)) < 0.1 &&
            geometry.dark === (mode !== 'light'),
          'Wrong theme/scale',
        );
        const issues = axe
          ? (
              await new AxeBuilder({ page: p })
                .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
                .analyze()
            ).violations.map((v) => ({
              id: v.id,
              nodes: v.nodes.map((n) => ({
                target: n.target,
                summary: n.failureSummary,
              })),
            }))
          : [];
        assert(
          !issues.length,
          'Accessibility ' + name + ' ' + JSON.stringify(issues),
        );
        await p.screenshot({
          path: path.join(dir, id + '-' + name + '.png'),
          fullPage: true,
        });
        checks.push({ name, ...geometry, axeScanned: axe, axe: issues });
      }
      const input = p.getByLabel('Invite code or link', { exact: true }),
        next = p.getByRole('button', { name: 'Continue', exact: true });
      const details = p.getByLabel('Patient age (years)', { exact: true }),
        pw = p.getByLabel('Password', { exact: true });
      const change = p.getByRole('button', {
        name: 'Use a different invitation',
        exact: true,
      });
      const nextPassword = p.getByRole('button', {
        name: 'Continue to password',
        exact: true,
      });
      const agree = p.getByRole('checkbox', { name: /I have read and agree/ });
      const join = p.getByRole('button', {
        name: 'Join Community',
        exact: true,
      });
      async function submitCode(value) {
        await input.fill(value);
        await input.press('Enter');
      }
      async function releaseReads(outcome) {
        s.lookup = outcome;
        const gates = s.readGates.splice(0);
        gates.forEach((fn) => fn());
      }
      async function fillDetails() {
        for (const [label, value] of [
          ['Patient age (years)', '70'],
          ['Care partner age (years)', '64'],
          ['Relationship to the patient', ' Spouse '],
          ['County of residence', ' Synthetic County '],
          ['State of residence', ' Maryland '],
        ])
          await p.getByLabel(label, { exact: true }).fill(value);
      }
      await p.goto(base + '/?tab=login');
      await p.getByRole('button', { name: /Join here/ }).click();
      await input.waitFor();
      assert(await next.isDisabled(), 'Blank invitation enabled');
      await snap('lookup-empty', true);
      await submitCode('javascript:invalid');
      await p
        .getByRole('alert')
        .filter({ hasText: 'Enter a valid invitation code or link.' })
        .waitFor();
      assert(s.lookups === 0, 'Invalid local code reached server');
      await snap('lookup-invalid');
      await input.fill(token('I'));
      await input.press('Tab');
      assert(
        await next.evaluate(
          (e) => e === document.activeElement && e.matches(':focus-visible'),
        ),
        'Continue keyboard focus missing',
      );
      await snap('lookup-focus');
      await next.hover();
      await snap('lookup-hover', true);
      s.lookup = 'pending';
      await p.keyboard.press('Enter');
      await waitGate(p, s.readGates);
      assert(s.lookups === 1, 'Enter submitted multiple lookups');
      assert(
        await p
          .getByRole('button', { name: 'Checking...', exact: true })
          .isDisabled(),
        'Lookup pending button enabled',
      );
      await snap('lookup-pending');
      await releaseReads('failed');
      await p
        .getByRole('alert')
        .filter({ hasText: 'Invitation service temporarily unavailable.' })
        .waitFor();
      await snap('lookup-failure');
      s.lookup = 'offline';
      await next.click();
      await p
        .getByRole('alert')
        .filter({
          hasText:
            'Could not check this invitation. Check your connection and try again.',
        })
        .waitFor();
      for (const failure of ['expired', 'revoked', 'used']) {
        s.lookup = failure;
        await next.click();
        await p
          .getByRole('alert')
          .filter({ hasText: 'Invitation not found or expired' })
          .waitFor();
        assert(
          (await details.count()) === 0,
          'Invalid invitation opened intake',
        );
      }
      await snap('lookup-expired');
      s.lookup = 'pending';
      await submitCode(token('A'));
      await waitGate(p, s.readGates);
      await input.fill(token('B'));
      assert(await next.isEnabled(), 'Editing code kept obsolete request busy');
      s.lookup = 'success';
      await input.press('Enter');
      await details.waitFor();
      await p.getByText('newest@audit.example', { exact: true }).waitFor();
      await details.fill('70');
      const old = p.waitForResponse((r) =>
        r.url().endsWith('/invitations/' + token('A')),
      );
      await releaseReads('success');
      await old;
      await p.waitForTimeout(100);
      assert(
        (await details.inputValue()) === '70' &&
          (await p
            .getByText('newest@audit.example', { exact: true })
            .count()) === 1,
        'Old lookup replaced latest invitation/draft',
      );
      await snap('newer-invitation');
      await change.click();
      assert((await input.inputValue()) === '', 'Replacement retained token');
      s.lookup = 'pending';
      await submitCode(token('C'));
      await waitGate(p, s.readGates);
      await p
        .getByRole('button', { name: 'Back to sign in', exact: true })
        .click();
      await p.getByRole('button', { name: /Join here/ }).click();
      const abandoned = p.waitForResponse((r) =>
        r.url().endsWith('/invitations/' + token('C')),
      );
      await releaseReads('success');
      await abandoned;
      await p.waitForTimeout(100);
      assert(
        (await input.inputValue()) === '' && (await details.count()) === 0,
        'Abandoned lookup repopulated registration',
      );
      await snap('abandoned-lookup');
      s.lookup = 'expired';
      await p.goto(base + '/register?token=' + token('E'));
      await p
        .getByRole('alert')
        .filter({ hasText: 'Invitation not found or expired' })
        .waitFor();
      assert(
        (await input.count()) === 1 && (await details.count()) === 0,
        'Expired initial link opened intake',
      );
      await snap('initial-expired-link');
      s.lookup = 'success';
      await p.goto(base + '/register?token=' + token('L'));
      await details.waitFor();
      await p.getByText(longEmail, { exact: true }).waitFor();
      await snap('long-invitation', true);
      s.lookup = 'success';
      await p.goto(base + '/register?token=' + token('B'));
      await details.waitFor();
      await p.getByText('newest@audit.example', { exact: true }).waitFor();
      await snap('initial-valid-link');
      await change.click();
      s.lookup = 'success';
      await submitCode(
        base + '/register?token=' + token('B') + '&source=email',
      );
      await details.waitFor();
      await snap('intake', true);
      await nextPassword.click();
      assert((await pw.count()) === 0, 'Empty intake advanced');
      await fillDetails();
      for (const label of ['Patient age (years)', 'Care partner age (years)']) {
        for (const age of ['-1', '131', '70.5']) {
          await p.getByLabel(label, { exact: true }).fill(age);
          await nextPassword.click();
          assert((await pw.count()) === 0, 'Invalid age advanced');
        }
        await p
          .getByLabel(label, { exact: true })
          .fill(label.startsWith('Patient') ? '70' : '64');
      }
      for (const label of [
        'Relationship to the patient',
        'County of residence',
        'State of residence',
      ]) {
        const field = p.getByLabel(label, { exact: true });
        const previous = await field.inputValue();
        assert(
          (await field.getAttribute('maxlength')) === '100',
          'Text intake missing cap',
        );
        await field.fill(' ');
        await nextPassword.click();
        await p
          .getByRole('alert')
          .filter({ hasText: 'Complete all five fields with valid details.' })
          .waitFor();
        assert((await pw.count()) === 0, 'Whitespace intake advanced');
        if (label === 'State of residence')
          await snap('intake-validation', true);
        await field.fill(previous);
      }
      await nextPassword.click();
      await pw.waitFor();
      assert(
        (await pw.getAttribute('autocomplete')) === 'new-password' &&
          (await pw.getAttribute('maxlength')) === '128',
        'Password attributes missing',
      );
      await intact(
        p.getByText('Your anonymous user tag', { exact: true }),
        'Tag label',
      );
      await intact(
        p.getByText('You will receive a tag such as User-123', { exact: true }),
        'Tag guidance',
      );
      await intact(p.getByText('Auto-assigned', { exact: true }), 'Tag badge');
      await intact(
        p.getByRole('button', { name: 'Edit details', exact: true }),
        'Edit details',
      );
      await intact(change, 'Change invitation');
      await snap('password-form', true);
      const writes = s.writes;
      await join.click();
      await p
        .getByRole('alert')
        .filter({ hasText: '8 to 128 characters' })
        .waitFor();
      assert(s.writes === writes, 'Empty password submitted');
      await pw.fill('short');
      await join.click();
      await p
        .getByRole('alert')
        .filter({ hasText: '8 to 128 characters' })
        .waitFor();
      assert(s.writes === writes, 'Short password submitted');
      await pw.fill(secret);
      await join.click();
      await p
        .getByRole('alert')
        .filter({
          hasText: 'Please read and agree to the Community Guidelines.',
        })
        .waitFor();
      assert(s.writes === writes, 'Missing agreement submitted');
      await p
        .getByRole('button', { name: 'Read Community Guidelines', exact: true })
        .click();
      const dialog = p.getByRole('dialog', { name: 'Community Guidelines' });
      await dialog.waitFor();
      for (let k = 0; k < 6; k++) await p.keyboard.press('Tab');
      assert(
        await dialog.evaluate((e) => e.contains(document.activeElement)),
        'Policy focus escaped',
      );
      await snap('guidelines');
      await p.keyboard.press('Escape');
      assert(!(await agree.isChecked()), 'Viewing policy accepted agreement');
      await agree.check();
      await p
        .getByRole('button', { name: 'Edit details', exact: true })
        .click();
      assert((await details.inputValue()) === '70', 'Edit lost details');
      await nextPassword.click();
      assert(
        (await pw.inputValue()) === secret && (await agree.isChecked()),
        'Edit lost password/agreement draft',
      );
      await change.click();
      assert(
        (await input.inputValue()) === '' && (await pw.count()) === 0,
        'Invitation replacement retained password',
      );
      s.lookup = 'success';
      await submitCode(token('B'));
      await details.waitFor();
      assert(
        (await details.inputValue()) === '',
        'Another invitation retained intake',
      );
      await fillDetails();
      await nextPassword.click();
      assert(
        (await pw.inputValue()) === '' && !(await agree.isChecked()),
        'Another invitation inherited password/agreement',
      );
      await pw.fill(secret);
      await agree.check();
      s.write = 'pending';
      s.writeGates = [];
      await join.click();
      await waitGate(p, s.writeGates);
      for (const name of [
        'Back to sign in',
        'Edit details',
        'Use a different invitation',
      ])
        assert(
          await p.getByRole('button', { name, exact: true }).isDisabled(),
          'Pending action enabled ' + name,
        );
      assert(
        (await pw.isDisabled()) && (await agree.isDisabled()),
        'Submitted credentials remained editable',
      );
      await snap('register-pending');
      s.write = 'failed';
      s.writeGates.splice(0).forEach((fn) => fn());
      await p
        .getByRole('alert')
        .filter({ hasText: 'Account setup temporarily unavailable.' })
        .waitFor();
      assert(
        (await pw.inputValue()) === secret &&
          (await agree.isChecked()) &&
          (await change.isEnabled()),
        'Registration failure lost draft/recovery',
      );
      await snap('register-failure', true);
      s.write = 'conflict';
      await join.click();
      await p
        .getByRole('alert')
        .filter({
          hasText:
            'An account with these details already exists. Try signing in, or contact your care team for help.',
        })
        .waitFor();
      assert(
        (await pw.inputValue()) === secret &&
          (await p
            .getByRole('button', { name: 'Back to sign in', exact: true })
            .isEnabled()),
        'Existing-account conflict lost draft/sign-in path',
      );
      await snap('register-conflict');
      s.write = 'offline';
      await join.click();
      await p
        .getByRole('alert')
        .filter({
          hasText:
            'Could not complete account setup. Check your connection, then try signing in with the invited email.',
        })
        .waitFor();
      s.write = 'pending';
      s.writeGates = [];
      const beforeTimeout = s.writes;
      await join.click();
      await waitGate(p, s.writeGates);
      await p.clock.fastForward(30_001);
      await p
        .getByRole('alert')
        .filter({ hasText: 'Account setup is taking longer than expected.' })
        .waitFor();
      assert(
        s.writes === beforeTimeout + 1 &&
          (await change.isEnabled()) &&
          (await pw.isEnabled()),
        'Timeout retried write or held UI',
      );
      await snap('register-timeout');
      s.writeGates.splice(0).forEach((fn) => fn());
      await p.waitForTimeout(50);
      s.write = 'success';
      await join.click();
      await p.locator('header').waitFor();
      await p
        .getByText('Loading...', { exact: true })
        .waitFor({ state: 'hidden' });
      await p.waitForLoadState('networkidle');
      assert(
        !p.url().includes('token=') && new URL(p.url()).pathname === '/',
        'Successful registration URL not cleaned',
      );
      assert(
        s.lastPayload.token === token('B') &&
          s.lastPayload.carePartnerDetails.patientAge === 70 &&
          s.lastPayload.carePartnerDetails.relationshipToPatient === 'Spouse' &&
          s.lastPayload.carePartnerDetails.county === 'Synthetic County' &&
          s.lastPayload.guidelinesAccepted === true &&
          !('anonymousHandle' in s.lastPayload),
        'Incomplete normalized registration payload',
      );
      assert(
        !s.unexpected.length,
        'Unexpected UI fixture endpoints ' + JSON.stringify(s.unexpected),
      );
      assert(
        (await p.evaluate(() => window.scrollY)) <= 1,
        'Successful registration retained the form scroll position',
      );
      await snap('registration-success');
      await p.reload();
      await p.locator('header').waitFor();
      await p
        .getByText('Loading...', { exact: true })
        .waitFor({ state: 'hidden' });
      assert(
        !s.unexpected.length,
        'Unexpected fixture endpoint after reload ' +
          JSON.stringify(s.unexpected),
      );
      assert(!errors.length, 'Uncaught errors ' + errors.join(','));
      results.push({
        id,
        engine,
        mode,
        width,
        height,
        condition,
        checks,
        keyboardLookup: true,
        invalidInvitations: true,
        staleLookupIgnored: true,
        abandonedLookupIgnored: true,
        identityShown: true,
        replacementCleared: true,
        intakeValidation: true,
        intactWords: true,
        policyKeyboard: true,
        agreementRequired: true,
        pendingLocked: true,
        timeoutRecovered: true,
        conflictGuidance: true,
        initialLinksValidated: true,
        longEmailWrapped: true,
        writeNotAutoRetried: true,
        normalizedPayload: true,
        success: true,
        reload: true,
        tokenRemoved: true,
        lookupCalls: s.lookups,
        registrationCalls: s.writes,
      });
      fs.writeFileSync(
        path.join(dir, 'results.json'),
        JSON.stringify(results, null, 2),
      );
      await p.unroute('**/api/v1/**');
      console.log(id, 'passed');
    }
    await c.close();
  }
} catch (error) {
  if (process.env.AUDIT_DEBUG_EVENTS && activePage && !activePage.isClosed())
    console.log(
      await activePage.evaluate(() => ({
        events: window.registrationAuditEvents?.slice(-15),
        scrollY,
        active: document.activeElement?.tagName,
      })),
    );
  if (activePage && !activePage.isClosed())
    await activePage
      .screenshot({ path: path.join(dir, 'failure.png'), fullPage: true })
      .catch(() => {});
  throw error;
} finally {
  await b.close();
}
console.log('Registration cases passed', results.length);
