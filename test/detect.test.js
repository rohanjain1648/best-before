import { test } from 'node:test';
import assert from 'node:assert/strict';
import { detect } from '../src/detect.js';

const MODELS = new Set(['gpt-5', 'gpt-4o-mini', 'gpt-4o-2024-08-06', 'o3', 'claude-sonnet-4-5', 'claude-sonnet-4-5-20250929', 'gemini-2.5-pro']);
const find = (path, text) => detect({ path, text }, MODELS).map((u) => `${u.product} ${u.version} @${u.line}`);
const models = (text, path = 'src/app.ts') => detect({ path, text }, MODELS).map((u) => u.version);

// AI models
test('finds a model name in code and reports its line', () => {
  assert.deepEqual(find('src/llm.ts', 'const a = 1;\nconst model = "gpt-5";'), ['ai-model gpt-5 @2']);
});

test('finds model names in env, yaml and python files', () => {
  assert.deepEqual(models('OPENAI_MODEL=gpt-5', '.env.example'), ['gpt-5']);
  assert.deepEqual(models('model: gpt-5', 'config.yaml'), ['gpt-5']);
  assert.deepEqual(models("llm = ChatOpenAI(model='gpt-5')", 'app.py'), ['gpt-5']);
});

test('a longer name that starts the same is a different model', () => {
  assert.deepEqual(models('"gpt-5.1" "gpt-5-mini" "gpt-5-turbo-x" "my-gpt-5"'), []);
});

test('understands provider prefixes and fine-tuned names', () => {
  assert.deepEqual(models('"openai/gpt-5" "openai:gpt-5" "models/gemini-2.5-pro" "ft:gpt-4o-2024-08-06:acme::x1"'),
    ['gpt-5', 'gpt-5', 'gemini-2.5-pro', 'gpt-4o-2024-08-06']);
});

test('leaves Bedrock, Vertex and Azure names alone, because those clouds set their own dates', () => {
  assert.deepEqual(models('"anthropic.claude-sonnet-4-5-20250929-v1:0" "claude-sonnet-4-5@20250929" "azure/gpt-5" "bedrock/claude-sonnet-4-5"'), []);
});

test('ignores a model name inside a web address', () => {
  assert.deepEqual(models('// see https://platform.openai.com/docs/models/gpt-5'), []);
});

test('a very short name such as o3 must be quoted or assigned to a model setting', () => {
  assert.deepEqual(models('const o3 = ozone(); gcc -o3 main.c'), []);
  assert.deepEqual(models('const model = "o3";'), ['o3']);
  assert.deepEqual(models('model: o3', 'config.yml'), ['o3']);
});

test('naming a tokenizer does not call the model', () => {
  assert.deepEqual(models('enc = tiktoken.encoding_for_model("gpt-5")', 'count.py'), []);
});

// Docker
test('reads the base image of a Dockerfile', () => {
  assert.deepEqual(find('Dockerfile', '# build\nFROM node:18-alpine AS build\nFROM --platform=linux/amd64 python:3.8.10-slim'),
    ['nodejs 18 @2', 'python 3.8.10 @3']);
});

test('fills in build arguments', () => {
  assert.deepEqual(find('docker/Dockerfile.web', 'ARG NODE_VERSION=16\nFROM node:${NODE_VERSION}-slim'), ['nodejs 16 @2']);
});

test('reads code names such as debian:buster', () => {
  assert.deepEqual(find('Dockerfile', 'FROM debian:buster-slim'), ['debian buster @1']);
});

test('reads images from compose files and registries', () => {
  assert.deepEqual(find('docker-compose.yml', 'services:\n  db:\n    image: "postgres:12.4"\n  cache:\n    image: docker.io/library/redis:6'),
    ['postgresql 12.4 @3', 'redis 6 @5']);
});

test('an image without a version cannot be judged', () => {
  assert.deepEqual(find('Dockerfile', 'FROM node:lts\nFROM node\nFROM node:alpine\nFROM build\nFROM acme/node:12'), []);
});

// GitHub Actions
const CI = '.github/workflows/ci.yml';
test('reads action versions, including pinned commits with a version comment', () => {
  assert.deepEqual(find(CI, '- uses: actions/upload-artifact@v3\n- uses: actions/download-artifact@9bc31d5ccc31df68ecc42ccf4149144866c47d8a # v3.0.2\n- uses: actions/cache/restore@v2.1'),
    ['github-action actions/upload-artifact@3 @1', 'github-action actions/download-artifact@3 @2', 'github-action actions/cache@2 @3']);
});

test('reads runner images, also from a matrix', () => {
  assert.deepEqual(find(CI, 'runs-on: ubuntu-20.04\nos: [macos-12, ubuntu-latest]'), ['github-runner ubuntu-20.04 @1', 'github-runner macos-12 @2']);
});

test('a cache key that starts like a runner name is not a runner', () => {
  assert.deepEqual(find(CI, 'key: ubuntu-20.04-node-modules'), []);
});

test('reads the language version a workflow installs', () => {
  assert.deepEqual(find(CI, "node-version: '16.x'\npython-version: 3.8"), ['nodejs 16 @1', 'python 3.8 @2']);
});

test('a test matrix lists every version it covers as one use', () => {
  const [use] = detect({ path: CI, text: 'node-version: [16, 18, 22]' }, MODELS);
  assert.deepEqual(use.matrix, ['16', '18', '22']);
});

test('only workflow files are read as workflows', () => {
  assert.deepEqual(find('docs/example.yml', 'runs-on: ubuntu-20.04'), []);
});

// Version files and packages
test('reads version files', () => {
  assert.deepEqual(find('.nvmrc', 'v16.20.0\n'), ['nodejs 16.20.0 @1']);
  assert.deepEqual(find('web/.nvmrc', 'lts/hydrogen'), ['nodejs 18 @1']);
  assert.deepEqual(find('.python-version', '3.8.12'), ['python 3.8.12 @1']);
  assert.deepEqual(find('runtime.txt', 'python-3.9.1'), ['python 3.9.1 @1']);
  assert.deepEqual(find('.tool-versions', 'nodejs 18.17.0\nruby 2.7.8'), ['nodejs 18.17.0 @1', 'ruby 2.7.8 @2']);
});

test('reads package.json: the Node pin and the frameworks', () => {
  const text = '{\n  "engines": { "node": "18.x" },\n  "dependencies": {\n    "next": "^13.4.1",\n    "left-pad": "1.0.0"\n  }\n}';
  assert.deepEqual(find('package.json', text), ['nodejs 18 @2', 'nextjs 13.4.1 @4']);
});

test('"node >=18" is a minimum, so it is not flagged', () => {
  assert.deepEqual(find('package.json', '{ "engines": { "node": ">=18" } }'), []);
});

test('a broken package.json is skipped, not fatal', () => {
  assert.deepEqual(find('package.json', '{ "engines": '), []);
});

test('reads Python, Ruby and PHP dependency files', () => {
  assert.deepEqual(find('requirements.txt', 'requests==2.0\nDjango==3.2.1'), ['django 3.2.1 @2']);
  assert.deepEqual(find('Gemfile', 'ruby "2.7.8"\ngem "rails", "~> 5.2"'), ['ruby 2.7.8 @1', 'rails 5.2 @2']);
  assert.deepEqual(find('composer.json', '{ "require": { "php": "^7.4", "laravel/framework": "^8.0" } }'), ['php 7.4 @1', 'laravel 8.0 @1']);
});

test('reads Lambda runtimes from templates and CDK code', () => {
  assert.deepEqual(find('serverless.yml', 'provider:\n  runtime: nodejs16.x'), ['aws-lambda nodejs16.x @2']);
  assert.deepEqual(find('main.tf', 'runtime = "python3.8"'), ['aws-lambda python3.8 @1']);
  assert.deepEqual(find('lib/stack.ts', 'runtime: lambda.Runtime.NODEJS_16_X,'), ['aws-lambda nodejs16.x @1']);
});
