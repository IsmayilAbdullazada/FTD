import { chromium, firefox, webkit } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';
import path from 'node:path';

const base = process.env.AUDIT_BASE_URL || 'http://localhost:5173';
const engine = process.env.AUDIT_BROWSER || 'chromium';
const type = { chromium, firefox, webkit }[engine];
if (!type) throw Error('Choose chromium, firefox or webkit.');
const dir = path.join(
  process.env.AUDIT_OUTPUT_DIR || 'work/recovery-transitions',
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
const results = [];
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
function assert(value, message) {
  if (!value) throw Error(message);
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
    p.on('pageerror', (error) => errors.push(error.message));
    for (const [width, height] of sizes) {
      await p.setViewportSize({ width, height });
      const id = `${mode}-${width}x${height}`;
      let request = 'success',
        context = 'success',
        requestGate,
        contextGate;
      await p.route('**/api/v1/auth/forgot-password', async (r) => {
        if (request === 'pending')
          await new Promise((resolve) => {
            requestGate = resolve;
          });
        await r.fulfill({
          status: request === 'failure' ? 503 : 200,
          contentType: 'application/json',
          body: JSON.stringify(
            request === 'failure'
              ? { error: 'Recovery temporarily unavailable. Please retry.' }
              : { success: true, requiresEmailLink: true },
          ),
        });
      });
      await p.route('**/api/v1/auth/password-reset-context', async (r) => {
        if (context === 'pending')
          await new Promise((resolve) => {
            contextGate = resolve;
          });
        await r.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ requiresProfile: false }),
        });
      });
      async function capture(state, axe = false) {
        await p.evaluate(() => document.fonts.ready);
        await p.waitForTimeout(150);
        const metrics = await p.evaluate(() => ({
          overflow: document.documentElement.scrollWidth > innerWidth + 1,
          font: parseFloat(getComputedStyle(document.documentElement).fontSize),
          dark: document.documentElement.classList.contains('dark'),
        }));
        assert(
          !metrics.overflow &&
            Math.abs(metrics.font - (mode === 'light' ? 16 : 20.8)) < 0.1 &&
            metrics.dark === (mode !== 'light'),
          'Invalid geometry or mode ' + id,
        );
        const violations = axe
          ? (
              await new AxeBuilder({ page: p })
                .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
                .analyze()
            ).violations.map((v) => v.id)
          : [];
        assert(
          !violations.length,
          'Accessibility ' + id + ' ' + violations.join(','),
        );
        await p.screenshot({
          path: path.join(dir, id + '-' + state + '.png'),
          fullPage: true,
        });
      }
      const generic = p.getByText(
        'If the account exists, open the password reset link sent by email.',
        { exact: true },
      );
      const guide = p.getByText('Choose a new password for your account.', {
        exact: true,
      });
      const send = p.getByRole('button', {
        name: 'Send reset link',
        exact: true,
      });
      await p.goto(base + '/?tab=forgot-password');
      const email = p.getByLabel('Email address', { exact: true });
      await email.fill('care@example.test');
      await email.press('Enter');
      await generic.waitFor();
      request = 'pending';
      await email.press('Enter');
      await p
        .getByRole('button', { name: 'Sending link...', exact: true })
        .waitFor();
      const deadline = Date.now() + 10000;
      while (!requestGate) {
        assert(Date.now() < deadline, 'Email request not intercepted');
        await p.waitForTimeout(20);
      }
      assert(
        (await generic.count()) === 0,
        'Stale email confirmation while pending',
      );
      await capture('resend-pending');
      const response = p.waitForResponse((r) =>
        r.url().includes('/auth/forgot-password'),
      );
      request = 'failure';
      requestGate();
      await response;
      await p
        .getByRole('alert')
        .filter({ hasText: 'Recovery temporarily unavailable.' })
        .waitFor();
      assert(
        (await generic.count()) === 0,
        'Stale email confirmation beside failure',
      );
      await capture('resend-failure', true);
      request = 'success';
      await email.press('Enter');
      await generic.waitFor();
      assert(
        (await p.getByRole('alert').count()) === 0,
        'Failure retained after successful retry',
      );
      await p.evaluate(() => {
        location.hash = 'resetToken=' + 'A'.repeat(43);
      });
      await p.getByLabel('New password', { exact: true }).waitFor();
      await guide.waitFor();
      context = 'pending';
      await p.evaluate(() => {
        location.hash = 'resetToken=' + 'B'.repeat(43);
      });
      await p.getByText('Checking your reset link…', { exact: true }).waitFor();
      const contextDeadline = Date.now() + 10000;
      while (!contextGate) {
        assert(Date.now() < contextDeadline, 'Link check not intercepted');
        await p.waitForTimeout(20);
      }
      assert(
        (await guide.count()) === 0 && (await generic.count()) === 0,
        'Old instructions while checking another link',
      );
      assert(
        (await p.getByLabel('New password', { exact: true }).count()) === 0,
        'Password before new link validation',
      );
      await capture('next-link-pending');
      const checked = p.waitForResponse((r) =>
        r.url().includes('/auth/password-reset-context'),
      );
      context = 'success';
      contextGate();
      await checked;
      await p.getByLabel('New password', { exact: true }).waitFor();
      await p.waitForFunction(() => !location.href.includes('resetToken'));
      assert(!errors.length, 'Page errors ' + errors.join(','));
      results.push({
        id,
        engine,
        mode,
        width,
        height,
        keyboardEnterRequest: true,
        resendPendingCleared: true,
        resendFailureCleared: true,
        retrySucceeded: true,
        nextLinkInstructionsCleared: true,
        nextLinkValidated: true,
        tokenRemoved: true,
        overflow: false,
        axe: [],
      });
      fs.writeFileSync(
        path.join(dir, 'results.json'),
        JSON.stringify(results, null, 2),
      );
      await p.unroute('**/api/v1/auth/forgot-password');
      await p.unroute('**/api/v1/auth/password-reset-context');
      console.log(id, 'passed');
      assert((await send.count()) === 0, 'Recovery failed to advance');
    }
    await c.close();
  }
} finally {
  await browser.close();
}
console.log('Recovery transition cases passed', results.length);
