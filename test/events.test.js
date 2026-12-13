import { test } from 'node:test';
import assert from 'node:assert/strict';
import { scanEvents } from '../web/events.js';

const line = (event) => new TextEncoder().encode(`${JSON.stringify(event)}\n`);
const START = { type: 'start', repo: 'acme/bot' };
const DONE = { type: 'done', report: {} };

const answer = (events, { breaks = false } = {}) => new Response(new ReadableStream({
  async pull(controller) {
    const next = events.shift();
    if (next) controller.enqueue(line(next));
    else if (breaks) controller.error(new TypeError('connection reset'));
    else controller.close();
  },
}));
const serverThatGives = (...answers) => {
  const asked = [];
  return { asked, fetch: async (url) => { asked.push(url); return answers.shift(); } };
};
const types = async (events) => { const seen = []; for await (const e of events) seen.push(e.type); return seen; };

test('passes on every event of a scan', async () => {
  const server = serverThatGives(answer([START, DONE]));
  assert.deepEqual(await types(scanEvents('acme/bot', { fetch: server.fetch })), ['start', 'done']);
  assert.deepEqual(server.asked, ['/api/scan?repo=acme%2Fbot']);
});

test('starts again by itself when the connection drops', async () => {
  const server = serverThatGives(answer([START], { breaks: true }), answer([START, DONE]));
  assert.deepEqual(await types(scanEvents('acme/bot', { fetch: server.fetch })), ['start', 'start', 'done']);
});

test('gives up after the second drop', async () => {
  const server = serverThatGives(answer([START], { breaks: true }), answer([], { breaks: true }));
  await assert.rejects(types(scanEvents('acme/bot', { fetch: server.fetch })));
  assert.equal(server.asked.length, 2);
});

test('a stream that ends without a result counts as a drop', async () => {
  const server = serverThatGives(answer([START]), answer([START, DONE]));
  assert.deepEqual(await types(scanEvents('acme/bot', { fetch: server.fetch })), ['start', 'start', 'done']);
});

test('does not start again when the visitor began another check', async () => {
  const controller = new AbortController();
  const server = serverThatGives(answer([START], { breaks: true }), answer([START, DONE]));
  await assert.rejects(async () => {
    for await (const event of scanEvents('acme/bot', { fetch: server.fetch, signal: controller.signal })) if (event.type === 'start') controller.abort();
  });
  assert.equal(server.asked.length, 1);
});
