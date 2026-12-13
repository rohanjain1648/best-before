import { test } from 'node:test';
import assert from 'node:assert/strict';
import { eventStream } from '../src/event-stream.js';

async function* events() {
  yield { type: 'start', repo: 'acme/bot' };
  const places = Array.from({ length: 100 }, (_, i) => ({ path: `f${i}.ts`, line: 1, text: 'x', kind: 'code' }));
  yield { type: 'done', report: { expired: [{ name: 'gpt-5', places }], soon: [], later: [], mentions: [] } };
}

test('sends one JSON event per line', async () => {
  const lines = (await new Response(eventStream(events())).text()).trim().split('\n').map((l) => JSON.parse(l));
  assert.deepEqual(lines.map((l) => l.type), ['start', 'done']);
});

test('sends at most 40 places per item, but says how many there are', async () => {
  const [, done] = (await new Response(eventStream(events())).text()).trim().split('\n').map((l) => JSON.parse(l));
  assert.equal(done.report.expired[0].places.length, 40);
  assert.equal(done.report.expired[0].placeCount, 100);
});

test('stops the scan when the visitor leaves', async () => {
  let stopped = false;
  async function* endless() {
    try {
      for (;;) yield { type: 'progress', files: 1 };
    } finally {
      stopped = true;
    }
  }
  const reader = eventStream(endless()).getReader();
  await reader.read();
  await reader.cancel();
  assert.equal(stopped, true);
});
