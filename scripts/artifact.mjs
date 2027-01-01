// One self-contained page for a Claude artifact, made from planner/index.html.
// npm run artifact             before launch: links say "link added at launch", no tools are listed
// npm run artifact -- --live   once the playbook page, this repo and the five tools are public
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const live = process.argv.includes('--live');
let html = readFileSync('planner/index.html', 'utf8').replaceAll('\r\n', '\n');

/** Replace something that must be there exactly once, so a change in the planner cannot slip past. */
function swap(from, to) {
  const parts = html.split(from);
  if (parts.length !== 2) throw new Error(`Expected once, found ${parts.length - 1} times: ${from}`);
  html = parts.join(to);
}

const about = 'A short planner for choosing which weekly tasks to give to AI. A person lists up to seven tasks and answers six yes or no questions about each. ' +
  'The page sorts them into hand over, keep, not yet and later, and gives a brief to fill in, limits, checks and a weekly half hour. Calm cards, one step at a time. Also called an AI task sorter or delegation checklist.';

// Head: Claude sets its own policy, so the page brings none.
swap(/<title>.*<\/title>/, `<title>Make your 2027 AI plan</title>\n<meta name="claude:search" content="${about}">`);
swap(/<meta http-equiv="Content-Security-Policy".*\n/, '');
html = html.replace(/^<(?:link rel="icon"|meta name="(?:robots|theme-color)").*\n/gm, '');
for (const name of ['inter', 'bricolage-grotesque'])
  swap(`url(fonts/${name}.woff2)`, `url(data:font/woff2;base64,${readFileSync(`planner/fonts/${name}.woff2`, 'base64')})`);

// Claude's viewer sets data-theme, or leaves it to the device. Only on screen, so paper stays white.
const dark = html.match(/@media \(prefers-color-scheme: dark\) \{\n  :root \{\n([\s\S]*?)  \}\n\}\n/);
if (!dark) throw new Error('No dark colours found.');
swap(dark[0], `@media screen and (prefers-color-scheme: dark) {\n  :root:not([data-theme=light]) {\n${dark[1]}  }\n}\n` +
  `@media screen {\n  :root[data-theme=dark] {\n    color-scheme: dark;\n${dark[1]}  }\n}\n:root[data-theme=light] { color-scheme: light; }\n`);

// There is no proof for "three minutes", and printing is blocked inside an artifact.
swap("'Make your 2027 AI plan in three minutes'", "'Make your 2027 AI plan'");
swap("      button('Print', 'plain', () => print()),\n", '');

if (!live) {
  swap(/<a href="[^"]*ai-playbook-for-small-business\/"[^>]*>Read the playbook<\/a>/, '<span class="hint">Read the playbook: link added at launch</span>');
  swap(/<a href="[^"]*"[^>]*>Text, templates and code on GitHub<\/a>/, 'Text, templates and code on GitHub: link added at launch.');
  swap(' The questions and the rules are also in the playbook, linked above.', '');
  for (const id of ['planted-mistakes', 'site-keys-sheet', 'automation-handover-pack', 'plugin-php-check', 'search-drop-split']) {
    swap(`id: '${id}', live: true`, `id: '${id}', live: false`);
    swap(`https://rehan-decodes.github.io/${id}/`, '');
  }
  swap(/const LOG = .*\n/, '');
  swap('return found.length < 2 ? [...found, LOG] : found;', 'return found;');
  swap('by Rehan Ur Rashid: https://github.com/rehan-decodes/prove-and-undo', 'by Rehan Ur Rashid: https://rehanurrashid.com');
}

mkdirSync('dist-artifact', { recursive: true });
writeFileSync('dist-artifact/index.html', html);
console.log(`dist-artifact/index.html: ${Math.round(html.length / 1024)} KB, links ${live ? 'live' : 'added at launch'}`);
