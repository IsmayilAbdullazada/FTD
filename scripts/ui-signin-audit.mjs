import { chromium, firefox, webkit } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';
import path from 'node:path';

const base = process.env.AUDIT_BASE_URL || 'http://localhost:5173';
const engine = process.env.AUDIT_BROWSER || 'chromium';
const phase = process.argv[2] || 'current';
const dir = path.join(
  process.env.AUDIT_OUTPUT_DIR || 'work/signin-audit',
  phase,
  engine,
);
fs.mkdirSync(dir, { recursive: true });
const type = { chromium, firefox, webkit }[engine];
if (!type) throw new Error('Choose chromium, firefox or webkit.');
const browser = await type.launch({
  headless: true,
  ...(engine === 'chromium'
    ? {
        executablePath: process.env.AUDIT_CHROMIUM_PATH,
        args: ['--no-sandbox'],
      }
    : {}),
});
const records = [];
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
function save(record) {
  records.push(record);
  fs.writeFileSync(
    path.join(dir, 'results.json'),
    JSON.stringify(records, null, 2),
  );
}
function check(value, message) {
  if (!value) throw new Error(message);
}
async function geometry(page) {
  return page.evaluate(() => ({
    overflow: document.documentElement.scrollWidth > innerWidth + 1,
    brokenImages: [...document.images].filter(
      (e) => e.complete && !e.naturalWidth,
    ).length,
  }));
}
try {
  for (const mode of ['light', 'dark-large']) {
    const context = await browser.newContext({ reducedMotion: 'reduce' });
    await context.addInitScript(
      ({ mode }) => {
        localStorage.setItem('hpc_theme', mode === 'light' ? 'light' : 'dark');
        localStorage.setItem(
          'ftdcare-font-size',
          mode === 'light' ? '100' : '130',
        );
      },
      { mode },
    );
    const page = await context.newPage();
    const pageErrors = [];
    page.on('pageerror', (e) => pageErrors.push(e.message));
    for (const [width, height] of sizes) {
      const id = `${mode}-${width}x${height}`;
      await page.setViewportSize({ width, height });
      await page.goto(base + '/?tab=login');
      await page.getByLabel('Email or Patient ID').waitFor();
      await page.waitForFunction(
        (scale) =>
          Math.abs(
            parseFloat(getComputedStyle(document.documentElement).fontSize) -
              (16 * scale) / 100,
          ) < 0.1,
        mode === 'light' ? 100 : 130,
      );
      await page.waitForTimeout(250);
      // Exercise the control, then return to the case's persisted theme.
      for (let toggle = 0; toggle < 2; toggle++) {
        const expectedDark = toggle === 0 ? mode === 'light' : mode !== 'light';
        await page
          .getByRole('button', { name: /Switch to (light|dark) mode/ })
          .click();
        await page
          .getByRole('button', {
            name: expectedDark ? 'Switch to light mode' : 'Switch to dark mode',
            exact: true,
          })
          .waitFor();
        await page.waitForFunction(
          (dark) =>
            document.documentElement.classList.contains('dark') === dark,
          expectedDark,
        );
      }
      await page.waitForTimeout(100);
      check(
        await page.evaluate(
          (dark) =>
            document.documentElement.classList.contains('dark') === dark,
          mode !== 'light',
        ),
        'Theme toggle did not return to the case theme',
      );
      check(
        await page.evaluate(
          (theme) => localStorage.getItem('hpc_theme') === theme,
          mode === 'light' ? 'light' : 'dark',
        ),
        'Theme was not persisted',
      );
      // Reload before the static baseline capture. WebKit can otherwise retain
      // a composited frame from the intermediate theme after rapid toggling.
      await page.reload();
      await page.getByLabel('Email or Patient ID').waitFor();
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(100);
      const submit = page.getByRole('button', { name: 'Sign in', exact: true });
      const identifier = page.getByLabel('Email or Patient ID');
      const password = page.getByLabel('Password', { exact: true });
      let calls = 0;
      let response = 'pending';
      let release;
      await page.route('**/api/v1/auth/login', async (route) => {
        calls++;
        if (response === 'pending')
          await new Promise((resolve) => {
            release = resolve;
          });
        if (response === 'offline') return route.abort('failed');
        return route.fulfill({
          status: response === 'unavailable' ? 503 : 401,
          contentType: 'application/json',
          body: JSON.stringify({
            error:
              response === 'unavailable'
                ? 'Sign-in temporarily unavailable. Please try again. ' +
                  'LongReference'.repeat(18)
                : 'Invalid email, Clinic Patient ID, or password',
          }),
        });
      });
      await page.screenshot({
        path: path.join(dir, id + '-initial.png'),
        fullPage: true,
      });
      await submit.click();
      check(
        calls === 0 && (await identifier.evaluate((e) => !e.validity.valid)),
        'Empty username submitted',
      );
      await identifier.fill('care@example.test');
      await submit.click();
      check(
        calls === 0 && (await password.evaluate((e) => !e.validity.valid)),
        'Empty password submitted',
      );
      check(
        (await identifier.getAttribute('autocomplete')) === 'username',
        'Missing username autocomplete',
      );
      check(
        (await password.getAttribute('autocomplete')) === 'current-password',
        'Missing password autocomplete',
      );
      await password.fill('Synthetic-test-password');
      await page
        .getByRole('button', { name: 'Show password', exact: true })
        .focus();
      await page.keyboard.press('Space');
      check(
        (await password.getAttribute('type')) === 'text',
        'Show password did not work',
      );
      await page.keyboard.press('Space');
      check(
        (await password.getAttribute('type')) === 'password',
        'Hide password did not work',
      );
      const remember = page.getByRole('checkbox', { name: 'Remember me' });
      await remember.uncheck();
      check(!(await remember.isChecked()), 'Remember off failed');
      await remember.check();
      // Reach submit by keyboard; compare with its unfocused appearance so an
      // ordinary button shadow cannot masquerade as a keyboard focus ring.
      await password.focus();
      const ordinary = await submit.evaluate((e) => ({
        outline: getComputedStyle(e).outlineStyle,
        shadow: getComputedStyle(e).boxShadow,
      }));
      await page.keyboard.press('Tab');
      await page.keyboard.press('Tab');
      await page.keyboard.press('Tab');
      const focus = await submit.evaluate((e) => ({
        active: e === document.activeElement,
        visible: e.matches(':focus-visible'),
        outline: getComputedStyle(e).outlineStyle,
        shadow: getComputedStyle(e).boxShadow,
      }));
      const focusIndicator =
        focus.active &&
        focus.visible &&
        (focus.outline !== 'none' || focus.shadow !== ordinary.shadow);
      await page.screenshot({
        path: path.join(dir, id + '-focus.png'),
        fullPage: true,
      });
      await page.keyboard.press('Enter');
      await page
        .getByRole('button', { name: 'Signing in...', exact: true })
        .waitFor();
      check(
        await page
          .getByRole('button', { name: 'Signing in...', exact: true })
          .isDisabled(),
        'Pending button not disabled',
      );
      await page.keyboard.press('Enter');
      check(calls === 1, 'Duplicate pending login');
      while (!release) await page.waitForTimeout(10);
      response = 'invalid';
      release();
      await page
        .getByRole('alert')
        .filter({ hasText: 'Invalid email' })
        .waitFor();
      check(
        (await identifier.inputValue()) === 'care@example.test',
        'Identifier lost on failure',
      );
      check(
        (await password.inputValue()) === 'Synthetic-test-password',
        'Password lost on retry',
      );
      response = 'unavailable';
      await submit.click();
      await page
        .getByRole('alert')
        .filter({ hasText: 'Sign-in temporarily unavailable' })
        .waitFor();
      const errorGeometry = await geometry(page);
      await page.screenshot({
        path: path.join(dir, id + '-error.png'),
        fullPage: true,
      });
      response = 'offline';
      await submit.click();
      await page
        .getByRole('alert')
        .filter({ hasText: /fetch|failed|network|load/i })
        .waitFor({ timeout: 1000 })
        .catch(async () => {
          await submit.waitFor();
          check(
            (await page.getByRole('alert').count()) === 1,
            'Network failure not reported',
          );
        });
      response = 'invalid';
      await submit.click();
      await page
        .getByRole('alert')
        .filter({ hasText: 'Invalid email' })
        .waitFor();
      // Explicitly inspect the stable hover state; clicking a button that moves
      // when an alert appears does not reliably leave the pointer hovering it.
      await submit.hover();
      await page.waitForTimeout(300);
      const axe = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();
      await page
        .getByRole('button', { name: 'Forgot password?', exact: true })
        .click();
      await page
        .getByRole('heading', { name: 'Reset your password' })
        .waitFor();
      check(
        (await page.getByLabel('Email address').inputValue()) ===
          'care@example.test',
        'Recovery email prefill lost',
      );
      await page
        .getByRole('button', { name: 'Back to sign in', exact: true })
        .click();
      await page.getByRole('button', { name: /Have an invite link/ }).click();
      await page.getByLabel('Invite code or link').waitFor();
      await page
        .getByRole('button', { name: 'Back to sign in', exact: true })
        .click();
      await page
        .getByRole('button', { name: 'Community Guidelines', exact: true })
        .click();
      await page
        .getByRole('dialog', { name: 'Community Guidelines' })
        .waitFor();
      const policy = page.getByRole('dialog', { name: 'Community Guidelines' });
      for (let tab = 0; tab < 6; tab++) await page.keyboard.press('Tab');
      const policyContained = await policy.evaluate((e) =>
        e.contains(document.activeElement),
      );
      const policyFits = await policy.evaluate((e) => {
        const bounds = e.getBoundingClientRect();
        return (
          bounds.top >= -1 &&
          bounds.bottom <= innerHeight + 1 &&
          bounds.left >= -1 &&
          bounds.right <= innerWidth + 1
        );
      });
      const policyWordsIntact = await policy
        .getByRole('heading', { name: 'Community Guidelines', exact: true })
        .evaluate((e) => {
          const node = e.firstChild;
          return ['Community', 'Guidelines'].every((word) => {
            const start = node.textContent.indexOf(word);
            const range = document.createRange();
            range.setStart(node, start);
            range.setEnd(node, start + word.length);
            return (
              new Set(
                [...range.getClientRects()].map((rect) => Math.round(rect.top)),
              ).size === 1
            );
          });
        });
      const policyCloseIntact = await policy
        .getByRole('button', { name: 'Close', exact: true })
        .evaluate((e) => {
          const range = document.createRange();
          range.selectNodeContents(e);
          return (
            new Set(
              [...range.getClientRects()].map((rect) => Math.round(rect.top)),
            ).size === 1
          );
        });
      await page.screenshot({ path: path.join(dir, id + '-guidelines.png') });
      await page.keyboard.press('Escape');
      const policyFocus = await page
        .getByRole('button', { name: 'Community Guidelines', exact: true })
        .evaluate((e) => e === document.activeElement);
      await page.unroute('**/api/v1/auth/login');
      save({
        id,
        engine,
        mode,
        width,
        height,
        focusIndicator,
        policyFocus,
        policyContained,
        policyFits,
        policyWordsIntact,
        policyCloseIntact,
        requests: calls,
        errorGeometry,
        axe: axe.violations.map((v) => ({
          id: v.id,
          targets: v.nodes.map((n) => ({
            target: n.target,
            summary: n.failureSummary,
          })),
        })),
        pageErrors: [...pageErrors],
      });
      console.log(id, focusIndicator ? 'focus pass' : 'FOCUS FAIL');
    }
    await context.close();
  }
  if (process.env.AUDIT_ACCOUNTS_FILE) {
    const { accounts, password } = JSON.parse(
      fs.readFileSync(process.env.AUDIT_ACCOUNTS_FILE),
    );
    for (const [role, width, height, remember, patientId] of [
      ['care', 320, 568, false, true],
      ['care', 1440, 900, true, false],
      ['clinician', 768, 1024, false, false],
      ['admin', 390, 844, true, false],
    ]) {
      const c = await browser.newContext({ viewport: { width, height } });
      const p = await c.newPage();
      await p.goto(base);
      await p
        .getByLabel('Email or Patient ID')
        .fill(
          patientId ? 'JHM-99210' : accounts.find((a) => a.role === role).email,
        );
      await p.getByLabel('Password', { exact: true }).fill(password);
      await p
        .getByRole('checkbox', { name: 'Remember me' })
        .setChecked(remember);
      await p.getByRole('button', { name: 'Sign in', exact: true }).click();
      await p.locator('header').waitFor();
      const cookie = (await c.cookies()).find((x) => x.name === 'jh_session');
      check(
        cookie &&
          cookie.httpOnly &&
          (remember
            ? cookie.expires > Date.now() / 1000
            : cookie.expires === -1),
        'Session persistence contract failed',
      );
      await p.reload();
      await p.locator('header').waitFor();
      save({
        role,
        width,
        height,
        remember,
        patientId,
        realLogin: true,
        httpOnly: cookie.httpOnly,
        persistenceCorrect: true,
        reloadAuthenticated: true,
      });
      await c.close();
    }
  }
} finally {
  await browser.close();
}
const failures = records.filter(
  (r) =>
    r.id &&
    (!r.focusIndicator ||
      !r.policyFocus ||
      !r.policyContained ||
      !r.policyFits ||
      !r.policyWordsIntact ||
      !r.policyCloseIntact ||
      r.errorGeometry.overflow ||
      r.errorGeometry.brokenImages ||
      r.axe.length ||
      r.pageErrors.length),
);
console.log(`Saved ${records.length} checks; failures: ${failures.length}`);
if (failures.length) process.exitCode = 1;
