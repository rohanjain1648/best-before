import { toPrompt, toCalendar } from '../src/report.js';
import { el, liveLabel, reportLabel } from './label.js';
import sample from './sample.js';

const SOON_DAYS = 90;
const $ = (id) => document.getElementById(id);
const form = $('form');
const input = $('repo');
const problem = $('problem');
const label = $('label');
const status = $('status');
const submit = form.querySelector('button');
let running = null;

show(sample, { note: 'This is an example.' });

form.addEventListener('submit', (event) => {
  event.preventDefault();
  check(input.value);
});
for (const button of document.querySelectorAll('[data-repo]')) {
  button.addEventListener('click', () => {
    input.value = button.dataset.repo;
    check(button.dataset.repo);
  });
}
window.addEventListener('popstate', checkFromAddress);
checkFromAddress();

function checkFromAddress() {
  const repo = new URLSearchParams(location.search).get('repo');
  if (!repo) return;
  input.value = repo;
  check(repo, { fromAddress: true });
}

async function check(text, { fromAddress = false } = {}) {
  const repo = text.trim();
  if (!repo) return fail('Type a repo first, for example owner/name.');

  running?.abort();
  const controller = running = new AbortController();
  const previous = [...label.childNodes];
  fail('');
  submit.textContent = 'Checking';
  label.setAttribute('aria-busy', 'true');
  status.textContent = `Checking ${repo}`;

  let live;
  try {
    for await (const event of scanEvents(repo, controller.signal)) {
      if (event.type === 'error') throw new Problem(event.message);
      if (event.type === 'start') {
        live = liveLabel(event);
        label.replaceChildren(...live.nodes);
        if (matchMedia('(max-width: 60rem)').matches) $('facts').scrollIntoView({ block: 'start' });
        if (!fromAddress) history.pushState(null, '', `?repo=${event.repo}`);
      }
      if (event.type === 'progress') live.progress(event);
      if (event.type === 'found' && (event.item.ended || event.item.daysLeft <= SOON_DAYS)) live.found(event.item);
      if (event.type === 'done') {
        show(event);
        const { expired, soon, files } = event.report;
        status.textContent = `Done. ${files} files read. ${expired.length} expired, ${soon.length} ending soon.`;
      }
    }
  } catch (error) {
    if (controller.signal.aborted) return;
    label.replaceChildren(...previous);
    status.textContent = '';
    fail(error instanceof Problem ? error.message : 'The check stopped before it finished. Check your connection and try again.');
  } finally {
    if (running === controller) {
      submit.textContent = 'Check';
      label.removeAttribute('aria-busy');
    }
  }
}

class Problem extends Error {}

async function* scanEvents(repo, signal) {
  const response = await fetch(`/api/scan?repo=${encodeURIComponent(repo)}`, { signal });
  if (!response.ok) throw new Error(`The server answered ${response.status}`);
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let rest = '';
  let finished = false;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    const lines = (rest + value).split('\n');
    rest = lines.pop();
    for (const line of lines) {
      const event = JSON.parse(line);
      finished ||= event.type === 'done' || event.type === 'error';
      yield event;
    }
  }
  if (!finished) throw new Error('The stream ended early');
}

function fail(message) {
  problem.textContent = message;
  input.toggleAttribute('aria-invalid', Boolean(message));
  if (message) input.focus();
}

function show(scan, options) {
  const { expired, soon, later } = scan.report;
  const actions = el('div', { class: 'actions' },
    expired.length + soon.length > 0 && el('button', { type: 'button', onclick: (e) => copy(e.target, toPrompt(scan.report)) }, 'Copy fix prompt for an agent'),
    soon.length + later.length > 0 && el('button', { type: 'button', onclick: () => download(scan) }, 'Download calendar'));
  label.replaceChildren(...reportLabel(scan, options), actions);
}

async function copy(button, text) {
  const name = button.textContent;
  try {
    await navigator.clipboard.writeText(text);
    button.textContent = 'Copied';
    status.textContent = 'Copied the fix prompt.';
  } catch {
    button.textContent = 'Your browser blocked copying';
  }
  setTimeout(() => { button.textContent = name; }, 2000);
}

function download(scan) {
  const url = URL.createObjectURL(new Blob([toCalendar(scan.report, { title: scan.repo })], { type: 'text/calendar' }));
  el('a', { href: url, download: `${scan.repo.replace('/', '-')}-end-dates.ics` }).click();
  URL.revokeObjectURL(url);
}
