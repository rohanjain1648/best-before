// Runs after a coding agent edits a file, and tells it when a line it just wrote uses something that has ended.
// Agents need this because their knowledge stops at training: they keep writing names that have since been retired.
import { readFileSync } from 'node:fs';
import { basename, relative } from 'node:path';
import { createScanner } from './scan.js';
import { endPhrase } from './report.js';
import { formatDate } from './dates.js';

export function checkEdit(hookInput, { today } = {}) {
  let edit;
  try {
    edit = JSON.parse(hookInput).tool_input;
  } catch {
    return null;
  }
  const written = [edit?.content, edit?.new_string, ...(edit?.edits ?? []).map((e) => e.new_string)].filter(Boolean).join('\n');
  if (!edit?.file_path || !written) return null;

  let text;
  try {
    text = readFileSync(edit.file_path, 'utf8');
  } catch {
    return null;
  }
  const fromHere = relative(process.cwd(), edit.file_path).replaceAll('\\', '/');
  const path = /^\.\.|:/.test(fromHere) ? basename(edit.file_path) : fromHere;

  const session = createScanner({ today }).start();
  session.add({ path, text });
  const { expired, soon, checkedOn } = session.finish();
  const found = [...expired, ...soon]
    .map((item) => ({ ...item, places: item.places.filter((p) => p.kind === 'code' && written.includes(p.text)) }))
    .filter((item) => item.places.length > 0);
  if (found.length === 0) return null;

  return [
    `Best Before: ${path} now uses something that has expired or ends soon.`,
    ...found.map((item) => `- Line ${item.places.map((p) => p.line).join(', ')}: ${item.name} ${endPhrase(item)}. ${item.consequence}${item.replacement ? ` Use ${item.replacement}.` : ''} Source: ${item.source.url}`),
    `These dates were checked against the sources above on ${formatDate(checkedOn)}. Change each line now and tell the user what you changed, unless they want the old version. To keep one, add the comment "best-before: ignore" on its line.`,
  ].join('\n');
}
