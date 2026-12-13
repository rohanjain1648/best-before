// Lists and reads the files of a folder on this computer.
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { shouldRead, ignoreRules } from './files.js';

export function* folderFiles(root) {
  const ignored = ignoreRules(readText(join(root, '.bestbeforeignore')) ?? '');
  for (const path of gitFiles(root) ?? walk(root)) {
    if (ignored(path) || !shouldRead(path, statSync(join(root, path), { throwIfNoEntry: false })?.size ?? Infinity)) continue;
    const text = readText(join(root, path));
    if (text !== null) yield { path, text };
  }
}

// Git already knows which files matter (and which are ignored). Returns null outside a git repo.
function gitFiles(root) {
  try {
    const options = { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] };
    const list = execFileSync('git', ['-C', root, '-c', 'core.fsmonitor=false', 'ls-files', '-z', '--cached', '--others', '--exclude-standard'], options);
    return list.split('\0').filter(Boolean);
  } catch {
    return null;
  }
}

function* walk(root, folder = '') {
  for (const entry of readdirSync(join(root, folder), { withFileTypes: true })) {
    const path = folder + entry.name;
    if (entry.isDirectory() && entry.name !== 'node_modules' && entry.name !== '.git') yield* walk(root, `${path}/`);
    else if (entry.isFile()) yield path;
  }
}

function readText(path) {
  try {
    return readFileSync(path, 'utf8');
  } catch {
    return null;
  }
}
