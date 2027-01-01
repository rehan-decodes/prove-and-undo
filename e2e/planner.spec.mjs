import { readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const GOOD = ['Yes', 'Yes', 'Yes', 'Yes', 'No', 'No'];
const HARD = ['Yes', 'Yes', 'Yes', 'No', 'No', 'No'];
const NO_PROOF = ['Yes', 'Yes', 'No', 'Yes', 'No', 'No'];
const file = () => (test.info().project.name === 'artifact' ? 'dist-artifact/index.html' : 'planner/index.html');
const beforeLaunch = () => readFileSync(file(), 'utf8').includes('link added at launch');
const LONG = 'Answer the same long question about delivery times, returns and repairs for people who order from us'.padEnd(100, '!');

const addTask = async (page, name) => { await page.getByLabel('What did you do last week?').fill(name); await page.getByRole('button', { name: 'Add', exact: true }).click(); };
const start = (page) => page.getByRole('button', { name: 'Next: six questions' }).click();
const answer = async (page, answers) => { for (const [i, a] of answers.entries()) await page.locator('fieldset').nth(i).getByRole('radio', { name: a }).check(); };
const go = (page, name) => page.getByRole('button', { name, exact: true }).click();
// With live tools the last task leads to the tool questions first. Before launch the artifact has none.
const toolsOrPlan = (page) => page.getByRole('button', { name: /^(Next: tools|See my plan)$/ }).click();
const plan = async (page, answers = ['No', 'No', 'No', 'No']) => {
  await toolsOrPlan(page);
  if (beforeLaunch()) return;
  await answer(page, answers);
  await go(page, 'See my plan');
};
const noAxe = async (page) => expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => `${v.id}: ${v.nodes[0].html}`)).toEqual([]);
const noSideways = async (page) => expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);

test('a whole plan: one to hand over, one to keep, one not yet', async ({ page }) => {
  await page.goto('./');
  await go(page, 'Reply to common questions');
  await addTask(page, 'Pay suppliers');
  await addTask(page, 'Write the monthly report');
  await start(page);
  await answer(page, GOOD); await go(page, 'Next task');
  await answer(page, HARD); await go(page, 'Next task');
  await answer(page, NO_PROOF); await plan(page);
  await expect(page.locator('.verdict.handover')).toContainText('Reply to common questions');
  await expect(page.locator('.verdict.keep')).toContainText('Hard to undo');
  await expect(page.locator('.rest')).toContainText('First find something to check it against');
  // Before launch the artifact lists no tool, because none is public yet.
  await expect(page.locator('.links a')).toHaveText(beforeLaunch() ? [] : ['Planted Mistakes', 'Weekly log']);
});

test('a skipped question is named and gets the focus', async ({ page }) => {
  await page.goto('./');
  await go(page, 'Sort leads');
  await start(page);
  await answer(page, ['Yes', 'Yes']);
  await toolsOrPlan(page);
  await expect(page.locator('#check .problem')).toHaveText('Question 3 has no answer yet.');
  await expect(page.locator('#check input').first()).toBeFocused();
});

test('empty, double and eighth tasks are explained', async ({ page }) => {
  await page.goto('./');
  await start(page);
  await expect(page.getByRole('alert')).toHaveText('Add one thing you did last week.');
  await addTask(page, 'One'); await addTask(page, 'one');
  await expect(page.getByRole('alert')).toHaveText('That task is already on your list.');
  for (const n of ['2', '3', '4', '5', '6', '7', '8']) await addTask(page, n);
  await expect(page.locator('.tasks li')).toHaveCount(7);
  await expect(page.getByRole('alert')).toContainText('Seven tasks is the most');
  await page.getByRole('button', { name: 'Remove 3' }).click();
  await expect(page.locator('.tasks li')).toHaveCount(6);
});

test('nothing ready still gives a next step', async ({ page }) => {
  await page.goto('./');
  await go(page, 'Make quotes');
  await start(page);
  await answer(page, NO_PROOF);
  await plan(page);
  await expect(page.getByText('Nothing is ready yet, and that is a useful answer.')).toBeVisible();
  await expect(page.locator('.verdict')).toContainText('One step away');
  await go(page, 'Change my answers');
  await expect(page.locator('#check input').nth(1)).toBeChecked();
  await answer(page, HARD);
  await plan(page);
  await expect(page.getByText('Try one more task')).toBeVisible();
});

test('questions about tools appear only when those tools are live', async ({ page }) => {
  await page.route('**/prove-and-undo/', async (route) => {
    const html = readFileSync(file(), 'utf8').replaceAll('live: false', 'live: true');
    await route.fulfill({ contentType: 'text/html', body: html });
  });
  await page.goto('./');
  await go(page, 'Sort leads');
  await start(page);
  await answer(page, GOOD);
  await go(page, 'Next: tools');
  await expect(page.locator('fieldset')).toHaveCount(4);
  await answer(page, ['No', 'No', 'Yes', 'Yes']);
  await go(page, 'See my plan');
  await expect(page.locator('.links a')).toHaveText(['Planted Mistakes', 'Plugin PHP Check', 'Search Drop Split']);
});

test('copy works, and a blocked copy shows the text', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('./');
  await go(page, 'Show me an example');
  await page.getByLabel('What it must never do').fill('Never offer a discount.');
  await go(page, 'Copy my plan');
  await expect(page.getByRole('status')).toContainText('Copied.');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('What it must never do: Never offer a discount.');
  await page.evaluate(() => { navigator.clipboard.writeText = () => Promise.reject(new Error('blocked')); });
  await go(page, 'Copy my plan');
  await expect(page.getByLabel('Your plan as text')).toBeFocused();
  await expect(page.getByLabel('Your plan as text')).toHaveValue(/HAND OVER FIRST: Reply to opening-hours questions/);
});

test('the plan prints on one page', async ({ page }) => {
  await page.goto('./');
  await go(page, 'Show me an example');
  const pdf = (await page.pdf({ preferCSSPageSize: true })).toString('latin1');
  expect(pdf.match(/\/Type\s*\/Page\b/g)).toHaveLength(1);
});

test('the keyboard is enough', async ({ page }) => {
  await page.goto('./');
  await page.getByLabel('What did you do last week?').focus();
  await page.keyboard.type('Reply to reviews');
  await page.keyboard.press('Enter');
  const tabTo = async (name) => {
    for (let i = 0; i < 40; i++) {
      if (await page.evaluate((n) => document.activeElement?.textContent === n, name)) return page.keyboard.press('Enter');
      await page.keyboard.press('Tab');
    }
    throw new Error(`no way to ${name} by keyboard`);
  };
  await tabTo('Next: six questions');
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
  for (const a of GOOD) {
    await page.keyboard.press('Tab');
    await page.keyboard.press('Space');
    if (a === 'No') await page.keyboard.press('ArrowRight');
  }
  if (!beforeLaunch()) {
    await tabTo('Next: tools');
    for (let i = 0; i < 4; i++) { await page.keyboard.press('Tab'); await page.keyboard.press('Space'); }
  }
  await tabTo('See my plan');
  await expect(page.locator('.verdict.handover')).toContainText('Reply to reviews');
});

test('a task written as HTML stays text', async ({ page }) => {
  await page.goto('./');
  await addTask(page, '<img src=x onerror=alert(1)><b>bold</b>');
  await expect(page.locator('.tasks')).toContainText('<b>bold</b>');
  await expect(page.locator('.tasks img, .tasks b')).toHaveCount(0);
});

test('nothing is requested after loading, and nothing is stored', async ({ page, context }) => {
  const requests = [];
  await page.goto('./', { waitUntil: 'networkidle' });
  page.on('request', (r) => requests.push(r.url()));
  await go(page, 'Show me an example');
  await page.getByLabel('Facts it cannot guess').fill('We close at 5.');
  await go(page, 'Make my own plan');
  expect(requests).toEqual([]);
  expect(await page.evaluate(() => localStorage.length + sessionStorage.length)).toBe(0);
  expect(await context.cookies()).toEqual([]);
});

for (const colorScheme of ['light', 'dark']) for (const width of [360, 1280]) {
  test(`every screen fits and reads well: ${colorScheme}, ${width} px`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.setViewportSize({ width, height: 780 });
    const check = async () => { await noSideways(page); await noAxe(page); };
    await page.goto('./');
    await addTask(page, LONG);
    await addTask(page, 'x'.repeat(100));
    await check();
    await start(page);
    await answer(page, GOOD);
    await check();
    await go(page, 'Next task');
    await answer(page, NO_PROOF);
    await toolsOrPlan(page);
    await check();
    if (!beforeLaunch()) { await answer(page, ['Yes', 'Yes', 'Yes', 'Yes']); await go(page, 'See my plan'); await check(); }
    const small = await page.locator('button:visible, textarea:visible').evaluateAll((all) => all.filter((n) => n.getBoundingClientRect().height < 44).map((n) => n.textContent));
    expect(small).toEqual([]);
  });
}
