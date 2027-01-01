// Real screenshots of the planner as a GIF, and the social preview. Needs ffmpeg. Run: npm run media
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium } from '@playwright/test';
import { serve } from './serve.mjs';

const out = 'docs/media';
const server = await serve(4328);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 860, height: 660 }, colorScheme: 'light' });
const tmp = mkdtempSync(join(tmpdir(), 'prove-'));
const frames = [];
const frame = async (seconds) => {
  const file = `f${frames.length / 2}.png`;
  await page.screenshot({ path: join(tmp, file) });
  frames.push(`file '${file}'`, `duration ${seconds}`);
};
const go = (name) => page.getByRole('button', { name, exact: true }).click();

await page.goto('http://127.0.0.1:4328/prove-and-undo/', { waitUntil: 'networkidle' });
await frame(1.6);
await go('Reply to common questions'); await frame(0.6);
await go('Make quotes'); await frame(0.6);
await page.getByLabel('What did you do last week?').fill('Pay suppliers'); await frame(0.8);
await go('Add'); await frame(1.2);
await go('Next: six questions'); await frame(0.8);
const answers = [['Yes', 'Yes', 'Yes', 'Yes', 'No', 'No'], ['Yes', 'Yes', 'No', 'Yes', 'No', 'No'], ['Yes', 'Yes', 'Yes', 'No', 'Yes', 'No']];
for (const [n, set] of answers.entries()) {
  for (const [i, a] of set.entries()) {
    await page.locator('fieldset').nth(i).getByRole('radio', { name: a }).check();
    if (n === 0) await frame(0.45);
  }
  await page.evaluate(() => scrollTo(0, 0));
  await frame(n ? 1 : 0.6);
  await go(n < 2 ? 'Next task' : 'Next: tools');
}
for (const [i, a] of ['Yes', 'No', 'Yes', 'No'].entries()) await page.locator('fieldset').nth(i).getByRole('radio', { name: a }).check();
await frame(1.2);
await go('See my plan');
await frame(3.4);
await page.getByText('Your four-line brief').evaluate((n) => n.scrollIntoView({ block: 'start' }));
await page.evaluate(() => scrollBy(0, -40));
await frame(2.2);
writeFileSync(join(tmp, 'list.txt'), [...frames, frames.at(-2)].join('\n'));
execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-i', 'list.txt', '-vf',
  'fps=10,scale=760:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=64[p];[b][p]paletteuse=dither=none', 'planner.gif'], { cwd: tmp });
copyFileSync(join(tmp, 'planner.gif'), `${out}/planner.gif`);

const font = (f) => `data:font/woff2;base64,${readFileSync(`planner/fonts/${f}.woff2`, 'base64')}`;
const card = await browser.newPage({ viewport: { width: 1280, height: 640 } });
await card.setContent(`<style>
@font-face{font-family:B;src:url(${font('bricolage-grotesque')});font-weight:200 800}
@font-face{font-family:I;src:url(${font('inter')});font-weight:100 900}
body{margin:0;width:1280px;height:640px;box-sizing:border-box;padding:84px 96px 76px;background:#fafaf7;color:#0a0f0d;display:flex;flex-direction:column;justify-content:space-between}
ul{list-style:none;margin:0;padding:0;display:grid;gap:44px} li{display:flex;align-items:center;gap:48px;font:800 112px/1 B;letter-spacing:-.035em}
svg{width:116px;height:116px;flex:none;overflow:visible} div{display:flex;justify-content:space-between;align-items:baseline;font:600 32px I} em{font-style:normal;color:#55615c;font-weight:500}
</style><ul>
<li><svg viewBox="0 0 100 100"><rect x="4" y="4" width="92" height="92" rx="20" fill="#fff" stroke="#0a0f0d" stroke-width="7"/><path d="M24 52c8 8 14 15 20 24C58 42 78 14 108-8" fill="none" stroke="#047857" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/></svg>Can I prove it?</li>
<li><svg viewBox="0 0 100 100"><rect x="4" y="4" width="92" height="92" rx="20" fill="#fff" stroke="#0a0f0d" stroke-width="7"/></svg>Can I undo it?</li>
</ul><div><span>Prove and Undo</span><em>A plain way to work with AI</em></div>`);
await card.evaluate(() => document.fonts.ready);
await card.screenshot({ path: `${out}/social-preview.png` });
await browser.close();
server.close();
