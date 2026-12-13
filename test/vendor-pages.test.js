import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseAnthropic, parseOpenAI, parseGoogle } from '../src/vendor-pages.js';

// Rows copied from the vendors' own deprecation pages on 13 Dec 2026.
const anthropicPage = `
| API model name | Current state | Deprecated | Tentative retirement date |
| :---- | :---- | :---- | :---- |
| claude-opus-5-5 | Active | N/A | Not sooner than September 22, 2027 |
| claude-sonnet-4-5-20250929 | Retired | September 30, 2026 | November 30, 2026 |
| claude-haiku-4-5-20251001 | Active | N/A | Not sooner than October 15, 2026 |

| Retirement date | Deprecated model | Recommended replacement |
| ----- | ----- | ----- |
| November 30, 2026 | \`claude-sonnet-4-5-20250929\` | \`claude-sonnet-5-5\` |
`;

const openaiPage = `
| Shutdown date    | Affected model | Status | Recommended replacement | Announced |
| ---------------- | -------------- | ------ | ----------------------- | --------- |
| **Dec 11, 2026** | \`gpt-5\`, \`gpt-5-2025-08-07\` | Deprecated | \`gpt-6.2-sol\` | Jun 11, 2026 |

| Shutdown date    | Affected model or feature | Listed replacement | Notice date |
| ---------------- | ------------------------- | ------------------ | ----------- |
| **Nov 30, 2026** | \`/v1/prompts\` and reusable prompt objects | [Move prompts](https://example.com) | Jun 3, 2026 |
| **Oct 1, 2026**  | \`gpt-5.4-cyber\` | The most capable cyber model available to you. | Sep 11, 2026 |
| **Jan 4, 2024**  | Fine-tuning on \`davinci\` | \`davinci-002\` | Jul 6, 2023 |
| **Jan 4, 2024**  | \`ada\` | \`babbage-002\` | Jul 6, 2023 |
`;

const googlePage = `
{% table %}
  * Model
  * Release date
  * Shutdown date
  * Recommended replacement

  ---

  * \`gemini-4-carbon\`
  * November 10, 2026
  * No shutdown date announced
  * 

  ---

  * \`gemini-2.5-pro\`
  * June 17, 2025
  * December 1, 2026
  * \`gemini-3.8-flash\` (\`gemini-2.5-pro\` is deprecated. Effective December 1, 2026, the endpoint automatically routes API requests to \`gemini-3.8-flash\`.)

  ---

  * \`lyria-realtime-exp\`
  * May 20, 2025
  * December 15, 2026
  * None (will shut down on December 15, 2026, with no automatic rerouting.)

{% /table %}
`;
const byId = (models, id) => models.find((m) => m.id === id);

test('Anthropic: a retired model keeps its date and replacement', () => {
  assert.deepEqual(byId(parseAnthropic(anthropicPage), 'claude-sonnet-4-5-20250929'), {
    id: 'claude-sonnet-4-5-20250929', provider: 'anthropic', ends: '2026-11-30', replacement: 'claude-sonnet-5-5',
  });
});

test('Anthropic: the undated name retires with its snapshot', () => {
  assert.equal(byId(parseAnthropic(anthropicPage), 'claude-sonnet-4-5').ends, '2026-11-30');
});

test('Anthropic: "not sooner than" is not an end date', () => {
  const models = parseAnthropic(anthropicPage);
  assert.equal(byId(models, 'claude-haiku-4-5-20251001'), undefined);
  assert.equal(byId(models, 'claude-opus-5-5'), undefined);
});

test('OpenAI: every name in a row gets the shutdown date', () => {
  const models = parseOpenAI(openaiPage);
  assert.deepEqual(byId(models, 'gpt-5'), { id: 'gpt-5', provider: 'openai', ends: '2026-12-11', replacement: 'gpt-6.2-sol' });
  assert.equal(byId(models, 'gpt-5-2025-08-07').ends, '2026-12-11');
});

test('OpenAI: skips endpoints, fine-tuning rows and names that are ordinary words', () => {
  const ids = parseOpenAI(openaiPage).map((m) => m.id);
  assert.deepEqual(ids, ['gpt-5', 'gpt-5-2025-08-07', 'gpt-5.4-cyber']);
});

test('OpenAI: advice written as a sentence is not a model name', () => {
  assert.equal(byId(parseOpenAI(openaiPage), 'gpt-5.4-cyber').replacement, null);
});

test('OpenAI: a replacement name does not need a digit', () => {
  const page = '| **Feb 26, 2027** | `whisper-1` | Deprecated | `gpt-live-transcribe` or `gpt-transcribe` | Aug 26, 2026 |';
  assert.equal(parseOpenAI(page)[0].replacement, 'gpt-live-transcribe');
});

test('Google: notices when requests are rerouted instead of refused', () => {
  assert.deepEqual(byId(parseGoogle(googlePage), 'gemini-2.5-pro'), {
    id: 'gemini-2.5-pro', provider: 'google', ends: '2026-12-01', replacement: 'gemini-3.8-flash', rerouted: true,
  });
});

test('Google: "no automatic rerouting" means it really stops', () => {
  assert.deepEqual(byId(parseGoogle(googlePage), 'lyria-realtime-exp'), {
    id: 'lyria-realtime-exp', provider: 'google', ends: '2026-12-15', replacement: null,
  });
});

test('Google: a model with no announced date is left out', () => {
  assert.equal(byId(parseGoogle(googlePage), 'gemini-4-carbon'), undefined);
});
