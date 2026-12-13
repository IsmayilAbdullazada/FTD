import { chromium, firefox, webkit } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';
const phase = process.argv[2] || 'current';
const base = process.env.AUDIT_BASE_URL || 'http://localhost:5173';
if (!process.env.AUDIT_ACCOUNTS_FILE)
  throw new Error(
    'Set AUDIT_ACCOUNTS_FILE to an external JSON file with accounts [{role,email}] and a local-only password. Never use production accounts.',
  );
const { accounts, password } = JSON.parse(
  fs.readFileSync(process.env.AUDIT_ACCOUNTS_FILE),
);
const browserName = process.env.AUDIT_BROWSER || 'chromium';
const browserType = { chromium, firefox, webkit }[browserName];
if (!browserType)
  throw new Error('AUDIT_BROWSER must be chromium, firefox or webkit.');
const browser = await browserType.launch({
  ...(browserName === 'chromium'
    ? {
        executablePath: process.env.AUDIT_CHROMIUM_PATH || undefined,
        args: ['--no-sandbox'],
      }
    : {}),
  headless: true,
});
const results = [];
const dir = `${process.env.AUDIT_OUTPUT_DIR || 'work/ui-audit'}/${phase}`;
fs.mkdirSync(dir, { recursive: true });
for (const role of ['public', 'care', 'clinician', 'admin']) {
  const context = await browser.newContext();
  await context.addInitScript(() =>
    sessionStorage.setItem('jh_companion_hint_dismissed', 'true'),
  );
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(base);
  await page.getByLabel('Email or Patient ID').waitFor();
  if (role !== 'public') {
    await page
      .getByLabel('Email or Patient ID')
      .fill(accounts.find((a) => a.role === role).email);
    await page.getByLabel('Password', { exact: true }).fill(password);
    await page.getByRole('button', { name: 'Sign in', exact: true }).click();
    await page.waitForTimeout(1200);
    if (
      await page.getByRole('button', { name: 'Agree and Continue' }).isVisible()
    ) {
      await page.getByRole('checkbox').check();
      await page.getByRole('button', { name: 'Agree and Continue' }).click();
    }
    await page.locator('header').waitFor();
  }
  const routes =
    role === 'public'
      ? ['login', 'forgot-password', 'reset-password']
      : [
          'feed',
          'compose',
          'knowledge',
          'updates',
          'calendar',
          ...(role !== 'care' ? ['moderation'] : []),
          ...(role === 'admin' ? ['admin'] : []),
        ];
  for (const route of routes) {
    await page.goto(`${base}/?tab=${route}`);
    await page.locator(role === 'public' ? 'main' : 'header').waitFor();
    await page.waitForLoadState('networkidle');
    await page
      .getByText('Loading...', { exact: true })
      .waitFor({ state: 'hidden' });
    for (const width of [
      1920, 1440, 1366, 1280, 1024, 768, 430, 390, 360, 320,
    ]) {
      await page.setViewportSize({
        width,
        height: {
          1920: 1080,
          1440: 900,
          1366: 768,
          1280: 720,
          1024: 768,
          768: 1024,
          430: 932,
          390: 844,
          360: 800,
          320: 568,
        }[width],
      });
      await page.waitForTimeout(100);
      if ([1440, 768, 390, 320].includes(width))
        await page.screenshot({
          path: `${dir}/${role}-${route}-${width}.png`,
          fullPage: true,
        });
      const metrics = await page.evaluate(() => ({
        scroll: document.documentElement.scrollWidth,
        width: innerWidth,
        headerOverlap: [...document.querySelectorAll('header button')]
          .filter((e) => e.getBoundingClientRect().width > 0)
          .flatMap((e, i, all) =>
            all
              .slice(i + 1)
              .filter((b) => {
                const a = e.getBoundingClientRect(),
                  r = b.getBoundingClientRect();
                return (
                  a.left < r.right - 1 &&
                  a.right > r.left + 1 &&
                  a.top < r.bottom - 1 &&
                  a.bottom > r.top + 1
                );
              })
              .map((b) => [
                e.getAttribute('aria-label') || e.innerText,
                b.getAttribute('aria-label') || b.innerText,
              ]),
          ),
        offscreen: [...document.querySelectorAll('header button')]
          .filter((e) => e.getBoundingClientRect().right > innerWidth + 1)
          .map((e) => e.getAttribute('aria-label') || e.innerText),
        brokenImages: [...document.images]
          .filter((i) => !i.complete || !i.naturalWidth)
          .map((i) => i.src),
      }));
      results.push({ role, route, width, ...metrics });
    }
    const axe = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    results.push({
      role,
      route,
      axe: axe.violations.map((v) => ({
        id: v.id,
        impact: v.impact,
        nodes: v.nodes
          .map((n) => ({ target: n.target, summary: n.failureSummary }))
          .slice(0, 8),
      })),
      errors: [...errors],
    });
  }
  await context.close();
}
fs.writeFileSync(`${dir}/results.json`, JSON.stringify(results, null, 2));
await browser.close();
console.log(
  'Saved',
  results.length,
  'route/viewport and accessibility records.',
);

const failures = results.filter(
  (r) =>
    r.scroll > r.width + 1 ||
    r.offscreen?.length ||
    r.headerOverlap?.length ||
    r.brokenImages?.length ||
    r.axe?.length ||
    r.errors?.length,
);
if (failures.length) {
  console.error(`${failures.length} checks need review; see results.json.`);
  process.exitCode = 1;
}
