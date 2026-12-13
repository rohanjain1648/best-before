// Scans a public GitHub repo and reports as it goes, so a page or a terminal can show findings live.
// Yields { type: 'start' | 'progress' | 'found' | 'done' | 'error', ... }.
import { parseRepo, downloadRepo } from './github.js';
import { createScanner } from './scan.js';
import { shouldRead, ignoreRules } from './files.js';

const ERRORS = {
  not_a_repo: 'That is not a GitHub repo. Use a form like owner/name or paste the link to the repo.',
  not_found: 'GitHub has no public repo with that name. If it is private, run Best Before on your own computer instead.',
  unavailable: 'GitHub did not send the repo. Wait a minute and try again.',
};
const failure = (code) => ({ type: 'error', code, message: ERRORS[code] });

export async function* scanRepo(input, {
  fetch = globalThis.fetch, today, maxBytes = 600 * 1024 * 1024, maxMs = 50_000, progressEveryMs = 80,
} = {}) {
  const target = parseRepo(input);
  if (!target) return yield failure('not_a_repo');

  const started = Date.now();
  const download = await downloadRepo(target, fetch).catch(() => ({ status: 0 }));
  if (download.status === 404) return yield failure('not_found');
  if (download.status !== 200) return yield failure('unavailable');

  const repo = `${target.owner}/${target.repo}`;
  yield { type: 'start', repo };

  const session = createScanner({ today }).start();
  let ignored = () => false;
  let commit;
  let bytes = 0;
  let files = 0;
  let lastProgress = 0;
  let partial = false;

  try {
    for await (const entry of download.entries) {
      commit ??= entry.commit;
      bytes += entry.size;
      if (bytes > maxBytes || Date.now() - started > maxMs) {
        partial = true;
        break;
      }
      // Skipped files count as progress too, so a repo full of images does not look frozen.
      if (Date.now() - lastProgress >= progressEveryMs) {
        lastProgress = Date.now();
        yield { type: 'progress', files, path: entry.path };
      }
      if (entry.path === '.bestbeforeignore') {
        ignored = ignoreRules(await entry.read());
        continue;
      }
      if (!shouldRead(entry.path, entry.size) || ignored(entry.path)) continue;

      files++;
      for (const item of session.add({ path: entry.path, text: await entry.read() })) yield { type: 'found', item };
    }
  } catch {
    return yield failure('unavailable'); // the download broke off, so the report would be wrong
  }
  yield { type: 'done', repo, commit, partial, report: session.finish() };
}
