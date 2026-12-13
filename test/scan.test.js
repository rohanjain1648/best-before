import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createScanner } from '../src/scan.js';

const scanner = createScanner({ today: '2026-12-13' }); // uses the real end-date data
const scan = (files) => {
  const session = scanner.start();
  for (const [path, text] of Object.entries(files)) session.add({ path, text });
  return session.finish();
};
const names = (items) => items.map((i) => i.name);

test('reports an expired model with where, when and what to use', () => {
  const { expired } = scan({ 'src/llm.ts': '\nconst model = "gpt-5";' });
  assert.equal(expired.length, 1);
  const [item] = expired;
  assert.equal(item.name, 'gpt-5');
  assert.equal(item.ends, '2026-12-11');
  assert.equal(item.daysLeft, -2);
  assert.deepEqual(item.places, [{ path: 'src/llm.ts', line: 2, text: 'const model = "gpt-5";', kind: 'code' }]);
});

test('puts many uses of one thing under one heading', () => {
  const { expired } = scan({ 'a.ts': '"gpt-5"', 'b.ts': '"gpt-5"\n"gpt-5"' });
  assert.equal(expired.length, 1);
  assert.equal(expired[0].places.length, 3);
});

test('separates ending soon from ending later', () => {
  const { soon, later, expired } = scan({ 'a.ts': '"gpt-4o-mini" "gpt-5.1"' });
  assert.deepEqual(names(soon), ['gpt-4o-mini']);
  assert.deepEqual(names(later), ['gpt-5.1']);
  assert.deepEqual(expired, []);
});

test('a current model is not reported, even one whose earliest end date has passed', () => {
  const { expired, soon, later } = scan({ 'a.ts': '"claude-haiku-4-5-20251001" "claude-opus-5-5"' });
  assert.deepEqual([expired, soon, later], [[], [], []]);
});

test('keeps docs, tests and comments apart from code that runs', () => {
  const { expired, mentions } = scan({
    'README.md': 'We used `gpt-5` before.', 'test/a.test.js': '"gpt-5"', 'src/a.js': '  // was gpt-5',
  });
  assert.deepEqual(expired, []);
  assert.deepEqual(names(mentions), ['gpt-5']);
  assert.deepEqual(mentions[0].places.map((p) => p.kind), ['docs', 'tests', 'comment']);
});

test('build settings that are commented out are not reported at all', () => {
  const { expired, mentions } = scan({ 'compose.yaml': '# image: node:16', Dockerfile: '# FROM node:16' });
  assert.deepEqual([expired, mentions], [[], []]);
});

test('a test matrix that also covers a supported version is deliberate', () => {
  const ci = (versions) => ({ '.github/workflows/ci.yml': `node-version: [${versions}]` });
  assert.deepEqual(scan(ci('16, 18, 24')).expired, []);
  assert.deepEqual(names(scan(ci('16, 18')).expired), ['Node.js 18', 'Node.js 16']);
});

test('lists what is broken before what is only unsupported, newest first', () => {
  const { expired } = scan({ 'Dockerfile': 'FROM node:18', 'a.py': 'm = "gpt-4"\nn = "gpt-5"' });
  assert.deepEqual(names(expired), ['gpt-5', 'gpt-4', 'Node.js 18']);
});

test('a line can be excused with a comment', () => {
  assert.deepEqual(scan({ 'a.ts': 'const old = "gpt-5"; // best-before: ignore' }).expired, []);
});

test('counts the files it read', () => {
  assert.equal(scan({ 'a.ts': '', 'b.ts': '' }).files, 2);
});

test('hands over each new item as it is found', () => {
  const session = scanner.start();
  assert.deepEqual(session.add({ path: 'a.ts', text: '"gpt-5"' }).map((i) => i.name), ['gpt-5']);
  assert.deepEqual(session.add({ path: 'b.ts', text: '"gpt-5"' }), []);
});

test('a notebook: code cells count, saved output does not', () => {
  const notebook = JSON.stringify({
    cells: [{ cell_type: 'code', outputs: [{ text: ['Message(model="gpt-4")\n'] }], source: ['ask(model="gpt-5")\n'] }],
  }, null, 1);
  const { expired, mentions } = scan({ 'demo.ipynb': notebook });
  assert.deepEqual(names(expired), ['gpt-5']);
  assert.deepEqual(mentions.map((i) => [i.name, i.places[0].kind]), [['gpt-4', 'output']]);
});
