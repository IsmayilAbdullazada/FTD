import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';
if (!process.env.AUDIT_ACCOUNTS_FILE)
  throw Error(
    'Set AUDIT_ACCOUNTS_FILE to local synthetic accounts; never use production accounts.',
  );
const { accounts, password } = JSON.parse(
  fs.readFileSync(process.env.AUDIT_ACCOUNTS_FILE),
);
const base = process.env.AUDIT_BASE_URL || 'http://localhost:5173';
const b = await chromium.launch({
  executablePath: process.env.AUDIT_CHROMIUM_PATH || undefined,
  args: ['--no-sandbox'],
});
const dir =
  (process.env.AUDIT_OUTPUT_DIR || 'work/ui-dialog-audit') +
  '/' +
  (process.argv[2] || 'current');
fs.mkdirSync(dir, { recursive: true });
const result = [];
const sizes = [
  [1440, 900],
  [768, 1024],
  [390, 844],
  [320, 568],
  [844, 390],
  [568, 320],
  [1024, 400],
];
const c = await b.newContext();
await c.addInitScript(() =>
  sessionStorage.setItem('jh_companion_hint_dismissed', 'true'),
);
const p = await c.newPage();
p.setDefaultTimeout(15000);
await p.goto(base);
await p
  .getByLabel('Email or Patient ID')
  .fill(accounts.find((a) => a.role === 'care').email);
await p.getByLabel('Password', { exact: true }).fill(password);
await p.getByRole('button', { name: 'Sign in', exact: true }).click();
await p.locator('header').waitFor();
async function capture(name) {
  for (const [width, height] of sizes) {
    await p.setViewportSize({ width, height });
    // Chromium settles dynamic viewport units asynchronously after a resize.
    await p.waitForTimeout(250);
    await p.screenshot({ path: `${dir}/${name}-${width}x${height}.png` });
    const metrics = await p
      .getByRole('dialog')
      .last()
      .evaluate((e) => {
        const r = e.getBoundingClientRect();
        return {
          box: { top: r.top, bottom: r.bottom, height: r.height },
          viewport: innerHeight,
          scrollHeight: e.scrollHeight,
          clientHeight: e.clientHeight,
          controls: [...e.querySelectorAll('button,input,a,textarea,select')]
            .filter((x) => x.getClientRects().length)
            .map((x) => {
              const b = x.getBoundingClientRect();
              return {
                name:
                  x.getAttribute('aria-label') ||
                  x.textContent?.trim() ||
                  x.getAttribute('placeholder'),
                top: b.top,
                bottom: b.bottom,
                offscreen: b.top < 0 || b.bottom > innerHeight,
              };
            }),
        };
      });
    result.push({ name, width, height, ...metrics });
  }
  await p.setViewportSize({ width: 390, height: 844 });
  const a = await new AxeBuilder({ page: p })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
    .analyze();
  result.push({
    name,
    axe: a.violations.map((v) => ({
      id: v.id,
      nodes: v.nodes.map((n) => ({
        target: n.target,
        summary: n.failureSummary,
      })),
    })),
  });
  fs.writeFileSync(`${dir}/results.json`, JSON.stringify(result, null, 2));
}
await p.getByRole('button', { name: 'Account menu' }).click();
await capture('account');
await p.keyboard.press('Escape');
await p.getByRole('button', { name: 'Account menu' }).click();
await p.getByRole('button', { name: 'Change Password', exact: true }).click();
await capture('password');
await p.keyboard.press('Escape');
await p
  .getByRole('button', { name: 'Open Care Companion', exact: true })
  .click();
await capture('companion');
await p.setViewportSize({ width: 390, height: 844 });
await p.getByRole('button', { name: 'Close assistant', exact: true }).focus();
for (let i = 0; i < 15; i++) {
  await p.keyboard.press('Tab');
  const f = await p.evaluate(() => ({
    tag: document.activeElement.tagName,
    label: document.activeElement.getAttribute('aria-label'),
    inside: !!document.activeElement.closest('#care-companion-dialog'),
  }));
  if (!f.inside) {
    result.push({ name: 'companion-mobile-focus-leak', tab: i + 1, ...f });
    break;
  }
}
result.push({
  name: 'companion-mobile-tab',
  focus: await p.evaluate(() => ({
    tag: document.activeElement.tagName,
    label: document.activeElement.getAttribute('aria-label'),
    inside: !!document.activeElement.closest('#care-companion-dialog'),
  })),
});
await p.getByRole('button', { name: 'Close assistant', exact: true }).click();
await p.getByRole('button', { name: 'Call support', exact: true }).click();
await capture('support');
await p.keyboard.press('Escape');
fs.writeFileSync(`${dir}/results.json`, JSON.stringify(result, null, 2));
await b.close();
const failures = result.filter(
  (r) =>
    r.axe?.length ||
    r.box?.top < -1 ||
    r.box?.bottom > r.viewport + 1 ||
    r.name === 'companion-mobile-focus-leak',
);
console.log(
  'Saved',
  result.length,
  'dialog checks; findings:',
  failures.length,
);
if (failures.length) process.exitCode = 1;
