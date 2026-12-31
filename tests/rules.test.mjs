import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';

// PLANNER points the same tests at the page built for the Claude artifact.
const html = readFileSync(process.env.PLANNER ?? new URL('../planner/index.html', import.meta.url), 'utf8');
const source = html.match(/<script id="rules">([\s\S]*?)<\/script>/)[1];
const context = vm.createContext({});
vm.runInContext(`${source}\nthis.rules = { QUESTIONS, TOOLS, SAMPLE, sortTask, makePlan, pickTools, planText };`, context);
const { QUESTIONS, TOOLS, SAMPLE, sortTask, makePlan, pickTools, planText } = context.rules;
const plain = (value) => JSON.parse(JSON.stringify(value));

const KEYS = ['weekly', 'done', 'check', 'undo', 'private', 'personal'];
const patterns = Array.from({ length: 64 }, (_, n) => Object.fromEntries(KEYS.map((k, i) => [k, Boolean(n & (1 << i))])));
const good = { weekly: true, done: true, check: true, undo: true, private: false, personal: false };
const task = (name, change = {}) => ({ name, answers: { ...good, ...change } });

// The rules table from the plan, written out a second time so the page is not its own judge.
const TABLE = [
  ['undo', false, 'keep', 'Hard to undo'],
  ['personal', true, 'keep', 'People expect you here'],
  ['check', false, 'notyet', 'First find something to check it against'],
  ['done', false, 'notyet', 'First write what done means'],
  ['private', true, 'notyet', 'First check what your AI tool does with data, or remove the names'],
  ['weekly', false, 'later', 'Too rare to be worth setting up'],
];

test('the six questions are asked in the planned order', () => {
  assert.deepEqual(plain(QUESTIONS.map((q) => q.id)), KEYS);
});

test('all 64 answer patterns give exactly one result, by the table', () => {
  const seen = {};
  for (const a of patterns) {
    const row = TABLE.find(([key, value]) => a[key] === value);
    const expected = row ? { result: row[2], reason: row[3] } : { result: 'handover', reason: 'You can prove it and undo it' };
    const got = plain(sortTask(a));
    assert.equal(got.result, expected.result, JSON.stringify(a));
    assert.equal(got.reason, expected.reason, JSON.stringify(a));
    seen[got.reason] = (seen[got.reason] ?? 0) + 1;
  }
  assert.deepEqual(Object.values(seen).sort((x, y) => y - x), [32, 16, 8, 4, 2, 1, 1]);
});

test('"cannot undo it" always wins', () => {
  const hard = patterns.filter((a) => !a.undo);
  assert.equal(hard.length, 32);
  for (const a of hard) assert.equal(sortTask(a).reason, 'Hard to undo');
});

test('a missing answer is an error, never a quiet yes', () => {
  for (const key of KEYS) assert.throws(() => sortTask({ ...good, [key]: undefined }), /no answer/);
});

test('the first task to hand over is the first in the visitor\'s own order', () => {
  const p = makePlan([task('a', { undo: false }), task('b'), task('c'), task('d', { personal: true })]);
  assert.equal(p.first.name, 'b');
  assert.equal(p.keep.name, 'a');
  assert.deepEqual(plain(p.rest.map((x) => x.name)), ['c', 'd']);
});

test('every task lands in the plan once', () => {
  for (let i = 0; i < 64; i++) {
    const list = [0, 7, 21, 35].map((step, n) => ({ name: `t${n}`, answers: patterns[(i + step) % 64] }));
    const p = makePlan(list);
    const names = [p.first, p.keep, ...p.rest].filter(Boolean).map((x) => x.name).sort();
    assert.deepEqual(plain(names), ['t0', 't1', 't2', 't3']);
  }
});

test('nothing ready: show the task with the fewest things in the way', () => {
  const p = makePlan([task('two steps', { check: false, done: false }), task('one step', { private: true }), task('keep', { undo: false })]);
  assert.equal(p.first, null);
  assert.equal(p.closest.name, 'one step');
  assert.equal(p.closest.blocks, 1);
});

test('nothing ready: a rare task or a task to keep is not called close', () => {
  assert.equal(makePlan([task('rare', { weekly: false }), task('keep', { undo: false })]).closest, null);
  assert.equal(makePlan([task('ready')]).closest, null);
});

test('tools: only live ones, only when they fit, three at most', () => {
  const all = TOOLS.map((t) => ({ ...t, live: true }));
  const none = TOOLS.map((t) => ({ ...t, live: false }));
  const yes = Object.fromEntries(TOOLS.map((t) => [t.id, true]));
  const names = (tools, answers) => plain(pickTools(tools, answers).map((t) => t.name));
  assert.deepEqual(names(all, yes), ['Planted Mistakes', 'Site Keys Sheet', 'Automation Handover Pack']);
  assert.deepEqual(names(all, { 'plugin-php-check': true, 'search-drop-split': true }), ['Planted Mistakes', 'Plugin PHP Check', 'Search Drop Split']);
  assert.deepEqual(names(all, {}), ['Planted Mistakes', 'Weekly log']);
  assert.deepEqual(names(none, yes), ['Weekly log']);
});

test('the example is Sunny Bakery, sorted as planned', () => {
  const p = makePlan(SAMPLE.tasks);
  assert.equal(p.first.name, 'Reply to opening-hours questions');
  assert.equal(p.keep.name, 'Pay suppliers');
  assert.equal(p.keep.reason, 'Hard to undo');
  assert.equal(p.rest[0].name, 'Make wedding cake quotes');
  assert.equal(p.rest[0].reason, 'First find something to check it against');
});

test('the copied text carries the task, the brief and the rule about silence', () => {
  const p = makePlan([task('Reply to common questions'), task('Pay suppliers', { undo: false })]);
  const text = planText(p, { facts: 'We close at 5.', done: '', never: 'Offer a discount.', takeback: 'More than 3 in 10.', proof: 'The price list.' }, pickTools(TOOLS, {}));
  for (const part of ['Reply to common questions', 'We close at 5.', 'Offer a discount.', 'More than 3 in 10.', 'The price list.', 'Pay suppliers', 'No answer means no.']) assert.ok(text.includes(part), part);
  assert.ok(text.includes('What done looks like: ____'));
  assert.ok(!text.includes('undefined'));
});
