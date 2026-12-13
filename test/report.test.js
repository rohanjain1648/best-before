import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createScanner } from '../src/scan.js';
import { toText, toPrompt, toCalendar } from '../src/report.js';

function reportFor(files) {
  const session = createScanner({ today: '2026-12-13' }).start();
  for (const [path, text] of Object.entries(files)) session.add({ path, text });
  return session.finish();
}
const report = reportFor({ 'src/llm.ts': 'const model = "gpt-5";\nconst cheap = "gpt-4o-mini";', 'README.md': 'uses `o3-mini`' });

test('the text report names the problem, the date, the place and the fix', () => {
  const text = toText(report, { title: 'support-bot' });
  assert.match(text, /support-bot: 1 expired, 1 ending soon \(2 files read\)/);
  assert.match(text, /gpt-5\s+ended 11 Dec 2026, 2 days ago/);
  assert.match(text, /OpenAI no longer accepts requests for this model\./);
  assert.match(text, /Use gpt-6\.2-sol/);
  assert.match(text, /src\/llm\.ts:1/);
  assert.match(text, /gpt-4o-mini\s+ends 14 Jan 2027, in 32 days/);
  assert.match(text, /Only in docs, tests, comments or old migrations: o3-mini/);
});

test('the text report has no colour codes unless asked', () => {
  assert.doesNotMatch(toText(report, {}), /\u001b\[/);
  assert.match(toText(report, { color: true }), /\u001b\[/);
});

test('a clean repo gets a clear all-good message', () => {
  assert.match(toText(reportFor({ 'a.ts': 'const x = 1;' }), { title: 'tidy' }), /tidy: nothing expired/);
});

test('the prompt gives a coding agent every place and the official source', () => {
  const prompt = toPrompt(report);
  assert.match(prompt, /gpt-5 \(ended 11 Dec 2026\): replace with gpt-6\.2-sol/);
  assert.match(prompt, /- src\/llm\.ts:1/);
  assert.match(prompt, /https:\/\/platform\.openai\.com\/docs\/deprecations/);
  assert.doesNotMatch(prompt, /o3-mini/);
});

test('the calendar has one all-day event per future end date', () => {
  const calendar = toCalendar(report, { title: 'support-bot' });
  assert.equal(calendar.match(/BEGIN:VEVENT/g).length, 1);
  assert.match(calendar, /DTSTART;VALUE=DATE:20270114\r\n/);
  assert.match(calendar, /SUMMARY:gpt-4o-mini ends \(support-bot\)\r\n/);
  assert.match(calendar, /^BEGIN:VCALENDAR\r\n/);
});
