import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const BIN = fileURLToPath(new URL('../bin/best-before.js', import.meta.url));
const run = (args, input) => {
  const { status, stdout, stderr } = spawnSync(process.execPath, [BIN, ...args, '--on', '2026-12-13'], { input, encoding: 'utf8' });
  return { status, stdout, stderr };
};

let root;
const folder = (name, files) => {
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, name, path)), { recursive: true });
    writeFileSync(join(root, name, path), text);
  }
  return join(root, name);
};
before(() => { root = mkdtempSync(join(tmpdir(), 'best-before-')); });
after(() => rmSync(root, { recursive: true, force: true }));

test('reports a folder and fails when something has expired', () => {
  const dir = folder('old', { 'src/llm.ts': 'const m = "gpt-5";', 'node_modules/x/i.js': '"gpt-4"' });
  const { status, stdout } = run([dir]);
  assert.equal(status, 1);
  assert.match(stdout, /old: 1 expired, 0 ending soon/);
  assert.match(stdout, /src\/llm\.ts:1/);
});

test('succeeds on a clean folder', () => {
  const { status, stdout } = run([folder('clean', { 'a.ts': 'const x = 1;' })]);
  assert.equal(status, 0);
  assert.match(stdout, /nothing expired/);
});

test('can also fail on what ends soon', () => {
  const dir = folder('soon', { 'a.ts': '"gpt-4o-mini"' });
  assert.equal(run([dir]).status, 0);
  assert.equal(run([dir, '--fail-on', 'soon']).status, 1);
});

test('can look ahead to a later date', () => {
  const dir = folder('ahead', { 'a.ts': '"gpt-4o-mini"' });
  assert.match(spawnSync(process.execPath, [BIN, dir, '--on', '2027-02-01'], { encoding: 'utf8' }).stdout, /1 expired/);
});

test('respects the ignore file', () => {
  const dir = folder('ignoring', { '.bestbeforeignore': 'data/', 'data/models.js': '"gpt-5"' });
  assert.equal(run([dir]).status, 0);
});

test('prints JSON for other tools and a prompt for agents', () => {
  const dir = folder('machine', { 'a.ts': '"gpt-5"' });
  assert.equal(JSON.parse(run([dir, '--json']).stdout).expired[0].name, 'gpt-5');
  assert.match(run([dir, '--prompt']).stdout, /replace with gpt-6\.2-sol/);
});

test('explains itself when the folder does not exist', () => {
  const { status, stderr } = run([join(root, 'missing')]);
  assert.equal(status, 2);
  assert.match(stderr, /No folder called/);
});

// The hook: an agent has just edited a file.
const edited = (file, tool_input) => run(['hook'], JSON.stringify({ tool_name: 'Edit', tool_input: { file_path: file, ...tool_input } }));

test('the hook tells an agent about the expired model it just wrote', () => {
  const file = join(folder('agent', { 'llm.ts': 'const a = 1;\nconst model = "gpt-5";\n' }), 'llm.ts');
  const { status, stderr } = edited(file, { new_string: 'const model = "gpt-5";' });
  assert.equal(status, 2); // exit code 2 is how a hook sends a message back to the agent
  assert.match(stderr, /gpt-5 ended 11 Dec 2026/);
  assert.match(stderr, /Use gpt-6\.2-sol/);
});

test('the hook says when the dates were checked, so an agent can act without looking them up again', () => {
  const file = join(folder('agent-act', { 'llm.ts': 'const model = "gpt-5";\n' }), 'llm.ts');
  const { stderr } = edited(file, { new_string: 'const model = "gpt-5";' });
  assert.match(stderr, /checked against the sources above on 13 Dec 2026/);
  assert.match(stderr, /Change each line now/);
});

test('the hook stays quiet about old lines the agent did not write', () => {
  const file = join(folder('agent-old', { 'llm.ts': 'const model = "gpt-5";\nconst b = 2;\n' }), 'llm.ts');
  assert.deepEqual(edited(file, { new_string: 'const b = 2;' }), { status: 0, stdout: '', stderr: '' });
});

test('the hook never gets in the way when it cannot understand the input', () => {
  assert.equal(run(['hook'], 'not json').status, 0);
  assert.equal(run(['hook'], '{}').status, 0);
  assert.equal(edited(join(root, 'gone.ts'), { new_string: 'x' }).status, 0);
});
