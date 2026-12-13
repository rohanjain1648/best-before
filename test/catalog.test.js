import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCatalog } from '../src/catalog.js';

const catalog = createCatalog({
  models: [
    { id: 'gpt-4-0314', provider: 'openai', ends: '2026-03-26', replacement: 'gpt-5' },
    { id: 'gpt-5', provider: 'openai', ends: '2026-12-11', replacement: 'gpt-6.2-sol' },
    { id: 'gemini-2.5-pro', provider: 'google', ends: '2026-12-01', replacement: 'gemini-3.8-flash', rerouted: true },
  ],
  modelSources: { openai: 'https://openai.example/deprecations', google: 'https://google.example/deprecations' },
  actions: [{ names: ['actions/upload-artifact'], majors: [3], ends: '2025-01-30', replacement: 'v7', source: 'https://github.example/v3' }],
  runners: [{ names: ['ubuntu-20.04'], ends: '2025-04-15', replacement: 'ubuntu-24.04', source: 'https://github.example/20' }],
  products: {
    nodejs: [
      { cycle: '26', ends: '2029-04-30', lts: '2026-10-28' },
      { cycle: '25', ends: '2026-06-01' },
      { cycle: '24', ends: '2028-04-30', lts: '2025-10-28' },
      { cycle: '18', ends: '2025-04-30', lts: '2022-10-25' },
    ],
    centos: [{ cycle: '6', ends: true }],
    nextjs: [{ cycle: '17', ends: false }, { cycle: '13', ends: '2024-12-21' }],
  },
  today: '2026-12-13',
});

test('a retired model breaks requests', () => {
  const fact = catalog.lookup({ product: 'ai-model', version: 'gpt-5' });
  assert.equal(fact.name, 'gpt-5');
  assert.equal(fact.ends, '2026-12-11');
  assert.equal(fact.effect, 'breaks');
  assert.equal(fact.replacement, 'gpt-6.2-sol');
  assert.equal(fact.source.url, 'https://openai.example/deprecations');
});

test('never recommends a replacement that has itself expired', () => {
  assert.equal(catalog.lookup({ product: 'ai-model', version: 'gpt-4-0314' }).replacement, 'gpt-6.2-sol');
});

test('a rerouted model keeps answering, so it is not called broken', () => {
  assert.equal(catalog.lookup({ product: 'ai-model', version: 'gemini-2.5-pro' }).effect, 'rerouted');
});

test('a switched-off GitHub Action breaks the workflow', () => {
  const fact = catalog.lookup({ product: 'github-action', version: 'actions/upload-artifact@3' });
  assert.equal(fact.name, 'actions/upload-artifact@v3');
  assert.equal(fact.effect, 'breaks');
  assert.equal(fact.replacement, 'actions/upload-artifact@v7');
});

test('an action version that still works is not in the catalog', () => {
  assert.equal(catalog.lookup({ product: 'github-action', version: 'actions/upload-artifact@4' }), null);
});

test('a removed runner image breaks the job', () => {
  assert.equal(catalog.lookup({ product: 'github-runner', version: 'ubuntu-20.04' }).effect, 'breaks');
});

test('an old runtime still runs but gets no security fixes', () => {
  const fact = catalog.lookup({ product: 'nodejs', version: '18.17.0' });
  assert.equal(fact.name, 'Node.js 18');
  assert.equal(fact.effect, 'unsupported');
  assert.equal(fact.ends, '2025-04-30');
});

test('recommends the long-term release with the most time left', () => {
  assert.equal(catalog.lookup({ product: 'nodejs', version: '18' }).replacement, 'Node.js 26');
});

test('a release with no end date cannot expire', () => {
  assert.equal(catalog.lookup({ product: 'nextjs', version: '17.0.1' }), null);
  assert.equal(catalog.lookup({ product: 'nextjs', version: '13.4' }).replacement, 'Next.js 17');
});

test('a release known to be over, without a date, is still reported', () => {
  const fact = catalog.lookup({ product: 'centos', version: '6' });
  assert.equal(fact.ends, null);
  assert.equal(fact.ended, true);
});

test('says what happens in plain words', () => {
  const says = (product, version) => catalog.lookup({ product, version }).consequence;
  assert.equal(says('ai-model', 'gpt-5'), 'OpenAI no longer accepts requests for this model.');
  assert.equal(says('ai-model', 'gemini-2.5-pro'), 'Google now sends these requests to gemini-3.8-flash.');
  assert.equal(says('github-action', 'actions/upload-artifact@3'), 'Workflows that use it fail.');
  assert.equal(says('github-runner', 'ubuntu-20.04'), 'GitHub no longer runs jobs on this image.');
  assert.equal(says('nodejs', '18'), 'It gets no more security fixes.');
});

test('uses the future tense while there is still time', () => {
  const early = createCatalog({
    models: [{ id: 'gpt-4o', provider: 'openai', ends: '2027-01-14', replacement: 'gpt-6-luna' }],
    modelSources: {}, actions: [], runners: [], products: {}, today: '2026-12-13',
  });
  const fact = early.lookup({ product: 'ai-model', version: 'gpt-4o' });
  assert.equal(fact.ended, false);
  assert.equal(fact.daysLeft, 32);
  assert.equal(fact.consequence, 'Requests will fail from this date.');
});

test('a Lambda runtime is replaced by the same language', () => {
  const lambda = createCatalog({
    models: [], modelSources: {}, actions: [], runners: [], today: '2026-12-13',
    products: { 'aws-lambda': [
      { cycle: 'python3.15', ends: '2029-06-30' }, { cycle: 'nodejs24.x', ends: '2028-04-30' }, { cycle: 'nodejs16.x', ends: '2024-06-12' },
    ] },
  });
  assert.equal(lambda.lookup({ product: 'aws-lambda', version: 'nodejs16.x' }).replacement, 'AWS Lambda nodejs24.x');
});
