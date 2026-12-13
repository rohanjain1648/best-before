import { test } from 'node:test';
import assert from 'node:assert/strict';
import { shouldRead, placeKind, ignoreRules } from '../src/files.js';

test('reads source, config and build files', () => {
  for (const path of ['src/app.ts', 'Dockerfile', '.env.example', '.nvmrc', '.github/workflows/ci.yml', 'main.tf', 'notebook.ipynb']) {
    assert.equal(shouldRead(path, 1000), true, path);
  }
});

test('skips dependencies, build output, lock files, images and huge files', () => {
  for (const path of ['node_modules/x/index.js', 'web/dist/app.js', 'package-lock.json', 'app.min.js', 'logo.png', 'vendor/a.php']) {
    assert.equal(shouldRead(path, 1000), false, path);
  }
  assert.equal(shouldRead('src/huge.json', 5_000_000), false);
});

test('tells code from docs and tests', () => {
  assert.equal(placeKind('src/app.ts'), 'code');
  assert.equal(placeKind('requirements.txt'), 'code');
  assert.equal(placeKind('docs/package.json'), 'code');
  assert.equal(placeKind('.github/workflows/test.yml'), 'code');
  assert.equal(placeKind('README.md'), 'docs');
  assert.equal(placeKind('src/app.test.ts'), 'tests');
  assert.equal(placeKind('tests/unit/test_llm.py'), 'tests');
  assert.equal(placeKind('pkg/client_test.go'), 'tests');
  assert.equal(placeKind('supabase/migrations/2024_add_profiles.sql'), 'history'); // already ran; never edited
});

test('an ignore file can exclude folders and file patterns', () => {
  const ignored = ignoreRules('# our own data\ndata/\n*.snap\nsrc/legacy.js\n');
  assert.equal(ignored('data/models.js'), true);
  assert.equal(ignored('src/a.snap'), true);
  assert.equal(ignored('src/legacy.js'), true);
  assert.equal(ignored('src/data.js'), false);
});
