import { chromium, firefox, webkit } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';
import path from 'node:path';
const base = process.env.AUDIT_BASE_URL || 'http://localhost:5173';
const engine = process.env.AUDIT_BROWSER || 'chromium';
const type = { chromium, firefox, webkit }[engine];
if (!type) throw new Error('Choose chromium, firefox or webkit.');
const dir = path.join(
  process.env.AUDIT_OUTPUT_DIR || 'work/recovery-audit',
  process.argv[2] || 'current',
  engine,
);
fs.mkdirSync(dir, { recursive: true });
const browser = await type.launch({
  headless: true,
  ...(engine === 'chromium'
    ? {
        executablePath: process.env.AUDIT_CHROMIUM_PATH,
        args: ['--no-sandbox'],
      }
    : {}),
});
const sizes = [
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
const result = [];
const token = 'R'.repeat(43);
const secret = 'Synthetic-recovery-password';
function assert(value, message) {
  if (!value) throw Error(message);
}
async function waitGate(page, state, key) {
  const deadline = Date.now() + 10000;
  while (!state[key]) {
    if (Date.now() > deadline)
      throw Error('Pending request was not intercepted');
    await page.waitForTimeout(20);
  }
}
function store(record) {
  result.push(record);
  fs.writeFileSync(
    path.join(dir, 'results.json'),
    JSON.stringify(result, null, 2),
  );
}
try {
  for (const mode of ['light', 'dark-large']) {
    const c = await browser.newContext({ reducedMotion: 'reduce' });
    await c.addInitScript((mode) => {
      localStorage.setItem('hpc_theme', mode === 'light' ? 'light' : 'dark');
      localStorage.setItem(
        'ftdcare-font-size',
        mode === 'light' ? '100' : '130',
      );
    }, mode);
    const p = await c.newPage();
    p.setDefaultTimeout(15000);
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    for (const [width, height] of sizes) {
      const id = `${mode}-${width}x${height}`;
      const checks = [];
      const s = {
        forgot: 'pending',
        context: 'pending',
        reset: 'pending',
        profile: false,
        forgotCalls: 0,
        contextCalls: 0,
        resetCalls: 0,
        releaseForgot: null,
        releaseContext: null,
        releaseReset: null,
        lastPayload: null,
      };
      await p.setViewportSize({ width, height });
      await p.route('**/api/v1/auth/**', async (route) => {
        const endpoint = new URL(route.request().url()).pathname
          .split('/')
          .at(-1);
        let status = 200,
          body = {};
        if (endpoint === 'forgot-password') {
          s.forgotCalls++;
          if (s.forgot === 'pending')
            await new Promise((resolve) => {
              s.releaseForgot = resolve;
            });
          if (s.forgot === 'offline') return route.abort('failed');
          status = s.forgot === 'failed' ? 503 : 200;
          body =
            status === 200
              ? {
                  success: true,
                  requiresEmailLink: true,
                  message: 'Generic recovery response',
                }
              : { error: 'Recovery temporarily unavailable. Please retry.' };
        } else if (endpoint === 'password-reset-context') {
          s.contextCalls++;
          if (s.context === 'pending')
            await new Promise((resolve) => {
              s.releaseContext = resolve;
            });
          if (s.context === 'offline') return route.abort('failed');
          status =
            s.context === 'failed' ? 503 : s.context === 'expired' ? 400 : 200;
          body =
            status === 200
              ? { requiresProfile: s.profile }
              : {
                  error:
                    status === 400
                      ? 'Reset link is invalid or expired. Request a new link.'
                      : 'Recovery service temporarily unavailable',
                };
        } else if (endpoint === 'reset-password') {
          s.resetCalls++;
          s.lastPayload = route.request().postDataJSON();
          if (s.reset === 'pending')
            await new Promise((resolve) => {
              s.releaseReset = resolve;
            });
          status = s.reset === 'failed' ? 503 : 200;
          body =
            status === 200
              ? { success: true, message: 'Password updated successfully.' }
              : {
                  error:
                    'Password update temporarily unavailable. Please retry.',
                };
        } else return route.fallback();
        await route.fulfill({
          status,
          contentType: 'application/json',
          body: JSON.stringify(body),
        });
      });
      async function snap(name, axe = false) {
        await p.evaluate(() => document.fonts.ready);
        await p.waitForTimeout(150);
        const geometry = await p.evaluate(() => ({
          overflow: document.documentElement.scrollWidth > innerWidth + 1,
          brokenImages: [...document.images].filter(
            (e) => e.complete && !e.naturalWidth,
          ).length,
        }));
        assert(
          !geometry.overflow && !geometry.brokenImages,
          'Invalid geometry ' + name,
        );
        const violations = axe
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
          !violations.length,
          'Accessibility violation ' + name + JSON.stringify(violations),
        );
        await p.screenshot({
          path: path.join(dir, id + '-' + name + '.png'),
          fullPage: true,
        });
        checks.push({ name, ...geometry, axeScanned: axe, axe: violations });
      }
      async function openReset(query = false) {
        await p.goto(
          base +
            (query
              ? '/?tab=reset-password&email=care%40example.test&resetToken=' +
                token
              : '/?tab=reset-password#resetToken=' + token),
        );
        await p
          .getByRole('heading', { name: 'Reset your password', exact: true })
          .waitFor();
        await p.waitForFunction(
          () => !window.location.href.includes('resetToken'),
          null,
          { timeout: 5000 },
        );
        assert(!p.url().includes(token), 'Token remains in browser URL');
      }
      await p.goto(base + '/?tab=forgot-password');
      const email = p.getByLabel('Email address', { exact: true });
      const send = p.getByRole('button', {
        name: 'Send reset link',
        exact: true,
      });
      await email.waitFor();
      await snap('request');
      await send.click();
      assert(s.forgotCalls === 0, 'Blank email submitted');
      await email.fill('invalid-address');
      await send.click();
      assert(s.forgotCalls === 0, 'Invalid email submitted');
      await p
        .getByLabel('Email address', { exact: true })
        .fill('care@example.test');
      await send.click();
      await p
        .getByRole('button', { name: 'Sending link...', exact: true })
        .waitFor();
      await waitGate(p, s, 'releaseForgot');
      assert(
        await p
          .getByRole('button', { name: 'Sending link...', exact: true })
          .isDisabled(),
        'Request pending action enabled',
      );
      await snap('request-pending');
      s.forgot = 'failed';
      s.releaseForgot();
      await p
        .getByRole('alert')
        .filter({ hasText: 'Recovery temporarily unavailable' })
        .waitFor();
      s.forgot = 'offline';
      await send.click();
      await send.waitFor();
      await p.getByRole('alert').waitFor();
      assert(
        (await email.inputValue()) === 'care@example.test',
        'Email lost after request failure',
      );
      s.forgot = 'success';
      await send.click();
      await p
        .getByRole('status')
        .filter({ hasText: 'If the account exists' })
        .waitFor();
      await snap('request-success', true);
      await openReset();
      await p.getByText('Checking your reset link…', { exact: true }).waitFor();
      await waitGate(p, s, 'releaseContext');
      assert(
        (await p.getByLabel('New password', { exact: true }).count()) === 0,
        'Password form shown before check',
      );
      await snap('context-pending');
      s.context = 'failed';
      s.releaseContext();
      await p
        .getByRole('alert')
        .filter({ hasText: 'Recovery service temporarily unavailable' })
        .waitFor();
      await snap('context-failure');
      s.context = 'success';
      await p
        .getByRole('button', { name: 'Retry checking link', exact: true })
        .click();
      const password = p.getByLabel('New password', { exact: true });
      const confirm = p.getByLabel('Confirm new password', { exact: true });
      const reset = p.getByRole('button', {
        name: 'Reset password',
        exact: true,
      });
      const agree = p.getByRole('checkbox', { name: /I have read and agree/ });
      await password.waitFor();
      assert(s.contextCalls === 2, 'Context retry did not repeat the check');
      assert(
        (await password.getAttribute('autocomplete')) === 'new-password',
        'New password autocomplete missing',
      );
      assert(
        (await password.getAttribute('maxlength')) === '128',
        'Password limit missing',
      );
      await snap('password-form', true);
      await password.fill('short');
      await confirm.fill('short');
      await agree.check();
      await reset.click();
      assert(s.resetCalls === 0, 'Short password submitted');
      await password.fill(secret);
      await confirm.fill('Different-password');
      await reset.click();
      await p
        .getByRole('alert')
        .filter({ hasText: 'Passwords do not match' })
        .waitFor();
      assert(s.resetCalls === 0, 'Mismatched password submitted');
      await confirm.fill(secret);
      await agree.uncheck();
      await reset.click();
      assert(s.resetCalls === 0, 'Missing agreement submitted');
      await p
        .getByRole('alert')
        .filter({
          hasText: 'Please read and agree to the Community Guidelines.',
        })
        .waitFor();
      await snap('password-agreement-error', true);
      await p
        .getByRole('button', { name: 'Read Community Guidelines', exact: true })
        .click();
      await p.getByRole('dialog', { name: 'Community Guidelines' }).waitFor();
      await p.keyboard.press('Escape');
      assert(
        !(await agree.isChecked()),
        'Policy reading accepted missing agreement',
      );
      await agree.check();
      await reset.click();
      await p
        .getByRole('button', { name: 'Updating password...', exact: true })
        .waitFor();
      await waitGate(p, s, 'releaseReset');
      assert(s.resetCalls === 1, 'Unexpected reset requests');
      await snap('password-pending');
      s.reset = 'failed';
      s.releaseReset();
      await p
        .getByRole('alert')
        .filter({ hasText: 'Password update temporarily unavailable' })
        .waitFor();
      assert(
        (await password.inputValue()) === secret &&
          (await confirm.inputValue()) === secret,
        'Password draft lost after failure',
      );
      await snap('password-failure');
      s.reset = 'success';
      await reset.click();
      await p.getByRole('button', { name: 'Sign in', exact: true }).waitFor();
      await p
        .getByRole('status')
        .filter({ hasText: 'Your password has been reset' })
        .waitFor();
      assert(
        (await p.getByLabel('Password', { exact: true }).inputValue()) === '',
        'Password retained on sign-in',
      );
      await snap('password-success');
      await openReset();
      await password.waitFor();
      await p
        .getByRole('button', { name: 'Back to sign in', exact: true })
        .click();
      await p
        .getByRole('button', { name: 'Forgot password?', exact: true })
        .click();
      await send.waitFor();
      assert(
        (await p
          .getByText('Checking your reset link…', { exact: true })
          .count()) === 0,
        'Abandoned reset stuck checking',
      );
      await snap('abandoned-return');
      s.context = 'expired';
      await openReset();
      await p
        .getByRole('alert')
        .filter({ hasText: 'Reset link is invalid or expired' })
        .waitFor();
      assert(
        (await p
          .getByRole('button', { name: 'Retry checking link', exact: true })
          .count()) === 0,
        'Expired token offers pointless check retry',
      );
      assert(
        (await password.count()) === 0,
        'Expired token exposes password form',
      );
      await snap('expired');
      await p
        .getByRole('button', { name: 'Request a new link', exact: true })
        .click();
      await send.waitFor();
      s.context = 'offline';
      await openReset();
      await p
        .getByRole('button', { name: 'Retry checking link', exact: true })
        .waitFor();
      s.context = 'success';
      await p
        .getByRole('button', { name: 'Retry checking link', exact: true })
        .click();
      await password.waitFor();
      s.profile = true;
      await openReset(true);
      await p.getByLabel('Patient age (years)', { exact: true }).waitFor();
      await snap('intake');
      const next = p.getByRole('button', {
        name: 'Continue to password',
        exact: true,
      });
      await next.click();
      assert((await password.count()) === 0, 'Empty intake advanced');
      for (const [label, value] of [
        ['Patient age (years)', '70'],
        ['Care partner age (years)', '64'],
        ['Relationship to the patient', '   '],
        ['County of residence', 'Synthetic County'],
        ['State of residence', 'Maryland'],
      ])
        await p.getByLabel(label, { exact: true }).fill(value);
      for (const age of ['131', '-1', '70.5']) {
        await p.getByLabel('Patient age (years)', { exact: true }).fill(age);
        await next.click();
        assert((await password.count()) === 0, 'Invalid age advanced');
      }
      await p.getByLabel('Patient age (years)', { exact: true }).fill('70');
      await next.click();
      await p
        .getByRole('alert')
        .filter({ hasText: 'Complete all five fields with valid details.' })
        .waitFor();
      await snap('intake-validation', true);
      await p
        .getByLabel('Relationship to the patient', { exact: true })
        .fill('Spouse');
      await next.click();
      await password.waitFor();
      await p
        .getByRole('button', { name: 'Edit details', exact: true })
        .click();
      assert(
        (await p
          .getByLabel('Patient age (years)', { exact: true })
          .inputValue()) === '70',
        'Edited intake lost age',
      );
      await next.click();
      await password.waitFor();
      assert(!(await agree.isChecked()), 'Agreement preaccepted');
      assert(
        (await p.getByRole('status').allTextContents()).some((text) =>
          text.includes('Choose a new password'),
        ),
        'Password step retained intake instructions',
      );
      await password.fill(secret);
      await confirm.fill(secret);
      const beforeIntakeAgreement = s.resetCalls;
      await reset.click();
      await p
        .getByRole('alert')
        .filter({
          hasText: 'Please read and agree to the Community Guidelines.',
        })
        .waitFor();
      assert(
        s.resetCalls === beforeIntakeAgreement,
        'Intake reset bypassed agreement',
      );
      await snap('intake-agreement-error');
      await p
        .getByRole('button', { name: 'Read Community Guidelines', exact: true })
        .click();
      await p.getByRole('dialog', { name: 'Community Guidelines' }).waitFor();
      for (let i = 0; i < 6; i++) await p.keyboard.press('Tab');
      assert(
        await p
          .getByRole('dialog')
          .evaluate((e) => e.contains(document.activeElement)),
        'Guidelines focus escaped',
      );
      await p.keyboard.press('Escape');
      assert(
        !(await agree.isChecked()),
        'Reading guidelines accepted agreement',
      );
      await password.fill(secret);
      await confirm.fill(secret);
      await agree.check();
      s.reset = 'success';
      await reset.click();
      await p.getByRole('button', { name: 'Sign in', exact: true }).waitFor();
      assert(
        s.lastPayload.carePartnerDetails.patientAge === 70 &&
          s.lastPayload.carePartnerDetails.relationshipToPatient === 'Spouse' &&
          s.lastPayload.guidelinesAccepted === true,
        'Required intake payload incomplete',
      );
      assert(
        (await p.getByLabel('Email or Patient ID').inputValue()) ===
          'care@example.test',
        'Reset email not restored after successful intake',
      );
      s.context = 'pending';
      s.releaseContext = null;
      await openReset();
      await waitGate(p, s, 'releaseContext');
      await p
        .getByRole('button', { name: 'Back to sign in', exact: true })
        .click();
      await p
        .getByRole('button', { name: 'Forgot password?', exact: true })
        .click();
      await send.waitFor();
      const complete = p.waitForResponse((r) =>
        r.url().includes('/auth/password-reset-context'),
      );
      s.context = 'success';
      s.releaseContext();
      await complete;
      await p.waitForTimeout(100);
      assert(
        (await send.count()) === 1 && (await password.count()) === 0,
        'Late context response replaced current request',
      );
      s.forgot = 'pending';
      s.releaseForgot = null;
      await p
        .getByLabel('Email address', { exact: true })
        .fill('care@example.test');
      await send.click();
      await waitGate(p, s, 'releaseForgot');
      s.context = 'success';
      s.profile = false;
      await openReset();
      await password.waitFor();
      const emailCompleted = p.waitForResponse((r) =>
        r.url().includes('/auth/forgot-password'),
      );
      s.forgot = 'success';
      s.releaseForgot();
      await emailCompleted;
      await p.waitForTimeout(100);
      assert(
        (await password.count()) === 1 &&
          (await p
            .getByText('Checking your reset link…', { exact: true })
            .count()) === 0,
        'Late email response cleared newer link',
      );
      s.reset = 'pending';
      s.releaseReset = null;
      await password.fill(secret);
      await confirm.fill(secret);
      await agree.check();
      await reset.click();
      await waitGate(p, s, 'releaseReset');
      await p
        .getByRole('button', { name: 'Request a new link', exact: true })
        .click();
      await send.waitFor();
      assert(
        await send.isEnabled(),
        'Abandoned reset kept new request disabled',
      );
      const resetCompleted = p.waitForResponse((r) =>
        r.url().includes('/auth/reset-password'),
      );
      s.reset = 'success';
      s.releaseReset();
      await resetCompleted;
      await p.waitForTimeout(100);
      assert(
        (await send.count()) === 1,
        'Late reset response navigated away from newer request',
      );
      assert(
        !(await p.evaluate(
          (token) =>
            JSON.stringify([
              Object.entries(localStorage),
              Object.entries(sessionStorage),
            ]).includes(token),
          token,
        )),
        'Reset token stored in browser storage',
      );
      assert(!errors.length, 'Uncaught page errors ' + errors.join(','));
      await p.unroute('**/api/v1/auth/**');
      store({
        id,
        engine,
        mode,
        width,
        height,
        checks,
        forgotCalls: s.forgotCalls,
        contextCalls: s.contextCalls,
        resetCalls: s.resetCalls,
        abandonedReturn: true,
        lateResponseIgnored: true,
        lateEmailIgnored: true,
        lateResetIgnored: true,
        tokenRemoved: true,
        profileRequired: true,
        policyAfterValidation: true,
        activeStageInstructions: true,
        validation: true,
        success: true,
      });
      console.log(id, 'passed');
    }
    await c.close();
  }
} finally {
  await browser.close();
}
assert(result.length === 24, 'Incomplete recovery matrix');
console.log('Recovery cases passed', result.length);
