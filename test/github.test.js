import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gzipSync } from 'node:zlib';
import { parseRepo } from '../src/github.js';
import { scanRepo } from '../src/scan-repo.js';

// --- a tiny tar writer, so the reader is tested on real bytes -----------------
function entry(name, body, type = '0') {
  const header = Buffer.alloc(512);
  header.write(name, 0, 100);
  header.write('0000644\0', 100);
  header.write(Buffer.byteLength(body).toString(8).padStart(11, '0') + '\0', 124);
  header.write(type, 156);
  header.write('ustar\0', 257);
  const data = Buffer.from(body);
  return Buffer.concat([header, data, Buffer.alloc((512 - (data.length % 512)) % 512)]);
}
const pax = (key, value) => {
  const rest = ` ${key}=${value}\n`;
  let length = rest.length + 1;
  while (String(length).length + rest.length !== length) length++;
  return `${length}${rest}`;
};
const SHA = 'a'.repeat(40);
const longPath = `top/${'deep/'.repeat(25)}llm.ts`;
const archive = gzipSync(Buffer.concat([
  entry('pax_global_header', pax('comment', SHA), 'g'),
  entry('top/', '', '5'),
  entry('top/.bestbeforeignore', 'skipped/'), // git lists dot files first
  entry('top/src/app.ts', 'const m = "gpt-5";'),
  entry('top/logo.png', 'gpt-5'),
  entry('top/skipped/old.ts', '"gpt-4"'),
  entry('x', pax('path', longPath), 'x'),
  entry('top/short', '"o3-mini"'),
  Buffer.alloc(1024),
]));

const inSmallChunks = (bytes, size) => new ReadableStream({
  start(controller) {
    for (let i = 0; i < bytes.length; i += size) controller.enqueue(new Uint8Array(bytes.subarray(i, i + size)));
    controller.close();
  },
});
const fakeFetch = (status, body) => async (url) => Object.assign(new Response(body, { status }), { requested: url });
const collect = async (events) => { const all = []; for await (const e of events) all.push(e); return all; };
const options = (fetch) => ({ fetch, today: '2026-12-13' });

test('understands the ways people write a repo', () => {
  const expected = { owner: 'vercel', repo: 'next.js', ref: 'HEAD' };
  for (const input of ['vercel/next.js', 'https://github.com/vercel/next.js', 'github.com/vercel/next.js/', ' https://github.com/vercel/next.js.git ', 'git@github.com:vercel/next.js.git']) {
    assert.deepEqual(parseRepo(input), expected, input);
  }
  assert.deepEqual(parseRepo('https://github.com/vercel/next.js/tree/canary/docs').ref, 'canary');
});

test('refuses anything that is not a GitHub repo', () => {
  for (const input of ['', 'next.js', 'https://gitlab.com/a/b', 'https://evil.example/a/b', '../../etc/passwd', 'a/b/c']) {
    assert.equal(parseRepo(input), null, input);
  }
});

test('scans a downloaded repo: finds, skips and keeps long paths', async () => {
  const events = await collect(scanRepo('acme/bot', options(fakeFetch(200, inSmallChunks(archive, 7)))));
  assert.equal(events[0].type, 'start');
  assert.deepEqual(events.filter((e) => e.type === 'found').map((e) => e.item.name), ['gpt-5', 'o3-mini']);
  const { report, commit } = events.at(-1);
  assert.equal(commit, SHA);
  assert.deepEqual(report.expired.map((i) => i.places[0].path), ['src/app.ts', longPath.slice(4)]);
});

test('says so when the repo is missing or private', async () => {
  const events = await collect(scanRepo('acme/nope', options(fakeFetch(404, 'Not Found'))));
  assert.deepEqual(events.map((e) => [e.type, e.code]), [['error', 'not_found']]);
});

test('says so when the text is not a repo', async () => {
  const events = await collect(scanRepo('hello', options(fakeFetch(200, ''))));
  assert.deepEqual(events.map((e) => [e.type, e.code]), [['error', 'not_a_repo']]);
});

test('stops at the size limit and marks the report as partial', async () => {
  const events = await collect(scanRepo('acme/huge', { ...options(fakeFetch(200, inSmallChunks(archive, 64))), maxBytes: 20 }));
  assert.equal(events.at(-1).type, 'done');
  assert.equal(events.at(-1).partial, true);
});

test('says so when the download breaks off half way', async () => {
  const events = await collect(scanRepo('acme/bot', options(fakeFetch(200, inSmallChunks(archive.subarray(0, 150), 50)))));
  assert.deepEqual([events.at(-1).type, events.at(-1).code], ['error', 'unavailable']);
});

test('keeps reporting progress while it passes files it does not need', async () => {
  const events = await collect(scanRepo('acme/bot', { ...options(fakeFetch(200, inSmallChunks(archive, 512))), progressEveryMs: 0 }));
  const seen = events.filter((e) => e.type === 'progress').map((e) => e.path);
  assert.ok(seen.includes('logo.png'), 'a long run of skipped files must not look like a frozen scan');
});
