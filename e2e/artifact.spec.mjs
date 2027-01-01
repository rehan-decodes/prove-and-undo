import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const FILE = 'dist-artifact/index.html';
const html = readFileSync(FILE, 'utf8');
const live = !html.includes('link added at launch');

// A locked frame like the one a Claude artifact runs in: own origin, no other server, no clipboard, no print.
async function open(page, theme) {
  const asked = [];
  const errors = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  await page.route('**/*', (route) => {
    const url = route.request().url();
    if (url === 'https://viewer.test/') return route.fulfill({ contentType: 'text/html', body: '<!doctype html><html lang="en"><title>Viewer</title><style>body{margin:0}iframe{border:0;width:100vw;height:100vh;display:block}</style><iframe title="Artifact" sandbox="allow-scripts allow-popups" src="https://page.test/"></iframe>' });
    if (url === 'https://page.test/') return route.fulfill({
      contentType: 'text/html',
      headers: { 'content-security-policy': "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; font-src data:; img-src data: blob:" },
      body: theme ? html.replace('<html lang="en">', `<html lang="en" data-theme="${theme}">`) : html,
    });
    asked.push(url);
    return route.abort();
  });
  await page.goto('https://viewer.test/');
  const frame = page.frameLocator('iframe');
  await expect(frame.getByRole('heading', { level: 1 })).toBeVisible();
  return { frame, asked, errors };
}

test('one file: no request, storage, download, print, AI call or link that is not live', () => {
  expect(html).not.toMatch(/\b(?:fetch|XMLHttpRequest|WebSocket|sendBeacon|localStorage|sessionStorage|indexedDB|window\.claude|print\(\))\b/);
  expect(html).not.toMatch(/<a [^>]*\bdownload\b|<form\b|<link\b|=> print\(/);
  expect(html).not.toMatch(/[\u2013\u2014]/);
  const links = new Set([...html.matchAll(/https?:\/\/[^"'\s)<]+/g)].map((m) => m[0]));
  if (live) expect(links).toContain('https://rehanurrashid.com/ai-playbook-for-small-business/');
  else expect([...links]).toEqual(['https://rehanurrashid.com']);
});

test('the rules are the planned ones: the same tests, all 64 answer patterns, run on this file', () => {
  const out = execFileSync(process.execPath, ['--test', '--test-reporter=tap', ...(live ? [] : ['--test-skip-pattern=/^tools:/']), 'tests/rules.test.mjs'], { env: { ...process.env, PLANNER: FILE }, encoding: 'utf8' });
  expect(out).toContain('ok 2 - all 64 answer patterns');
  expect(out).toContain('# fail 0');
});

for (const [name, size] of [['phone', { width: 360, height: 740 }], ['desktop', { width: 1280, height: 860 }]]) for (const mode of ['light', 'dark', 'device dark']) {
  test(`in a locked frame, ${name}, ${mode}: every screen reads well, copy falls back to a box`, async ({ page }) => {
    await page.setViewportSize(size);
    // Forced themes are tested against the opposite device setting.
    await page.emulateMedia({ colorScheme: mode === 'dark' ? 'light' : 'dark' });
    const { frame, asked, errors } = await open(page, mode === 'device dark' ? undefined : mode);
    const go = (text) => frame.getByRole('button', { name: text, exact: true }).click();
    const look = async (screen) => {
      const body = frame.locator('body');
      expect(await body.evaluate((b) => getComputedStyle(b).backgroundColor), screen).toBe(mode === 'light' ? 'rgb(250, 250, 247)' : 'rgb(14, 19, 17)');
      expect(await body.evaluate(() => document.documentElement.scrollWidth - innerWidth), screen).toBeLessThanOrEqual(0);
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map((v) => `${screen}: ${v.id} ${v.nodes[0]?.html}`)).toEqual([]);
      if (process.env.SHOTS) {
        const height = await body.evaluate(() => document.documentElement.scrollHeight);
        await page.setViewportSize({ ...size, height });
        await page.screenshot({ path: `test-results/artifact-${name}-${mode.replace(' ', '-')}-${screen}.png` });
        await page.setViewportSize(size);
      }
    };
    await go('Sort leads');
    await go('Make quotes');
    await look('tasks');
    await go('Next: six questions');
    const answer = async (answers) => { for (const [i, a] of answers.entries()) await frame.locator('fieldset').nth(i).getByRole('radio', { name: a }).check(); };
    await answer(['Yes', 'Yes']);
    await go('Next task');
    await expect(frame.getByText('Question 3 has no answer yet.')).toBeVisible();
    await look('question');
    await answer(['Yes', 'Yes', 'Yes', 'Yes', 'No', 'No']);
    await go('Next task');
    await answer(['Yes', 'Yes', 'Yes', 'No', 'No', 'No']);
    if (live) { await go('Next: tools'); await look('tools'); await answer(['No', 'Yes', 'Yes', 'Yes']); }
    await go('See my plan');
    await expect(frame.locator('.verdict.handover')).toContainText('Sort leads');
    await expect(frame.locator('.verdict.keep')).toContainText('Make quotes');
    await expect(frame.getByRole('button', { name: 'Print' })).toHaveCount(0);
    await frame.getByLabel('What it must never do').fill('Never offer a discount.');
    await go('Copy my plan');
    const box = frame.getByLabel('Your plan as text');
    await expect(box).toBeFocused();
    await expect(box).toHaveValue(/HAND OVER FIRST: Sort leads[\s\S]*Never offer a discount\./);
    if (!live) await expect(box).not.toHaveValue(/TOOLS|github/);
    await look('plan');
    await go('Start again');
    await go('Show me an example');
    await expect(frame.getByText('Sunny Bakery is an invented shop.')).toBeVisible();
    await look('example');
    expect(asked).toEqual([]);
    expect(errors.filter((e) => !/clipboard|permissions policy/i.test(e))).toEqual([]);
  });
}
