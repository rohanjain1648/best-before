#!/usr/bin/env node
import { readFileSync, statSync } from 'node:fs';
import { basename, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { createScanner } from '../src/scan.js';
import { folderFiles } from '../src/local.js';
import { parseRepo } from '../src/github.js';
import { scanRepo } from '../src/scan-repo.js';
import { checkEdit } from '../src/hook.js';
import { toText, toPrompt, toCalendar } from '../src/report.js';

const HELP = `Best Before finds what in your code has expired or is about to:
AI models, runtimes, Docker images, GitHub Actions and frameworks.

  best-before [folder]          check a folder (default: this one)
  best-before owner/repo        check a public GitHub repo
  best-before hook              check what a coding agent just wrote (reads the hook's JSON)

  --prompt                      print instructions for a coding agent to fix it
  --json                        print the full report as JSON
  --ics                         print a calendar of the end dates ahead
  --fail-on soon                also fail on what ends within 90 days (default: expired)
  --on 2027-03-01               see what will have expired by that date

Exit code: 0 nothing expired, 1 something has, 2 the check could not run.`;

const { values, positionals } = readArguments();
const options = { today: values.on };

if (values.help) print(HELP);
else if (positionals[0] === 'hook') hook();
else await check(positionals[0] ?? '.');

function readArguments() {
  try {
    const parsed = parseArgs({
      allowPositionals: true,
      options: {
        json: { type: 'boolean' }, prompt: { type: 'boolean' }, ics: { type: 'boolean' }, help: { type: 'boolean', short: 'h' },
        'fail-on': { type: 'string', default: 'expired' }, on: { type: 'string' },
      },
    });
    if (!['expired', 'soon'].includes(parsed.values['fail-on'])) throw new Error('--fail-on takes "expired" or "soon".');
    if (parsed.values.on && !/^\d{4}-\d\d-\d\d$/.test(parsed.values.on)) throw new Error('--on takes a date such as 2027-03-01.');
    return parsed;
  } catch (error) {
    stop(`${error.message}\nRun best-before --help to see the options.`);
  }
}

async function check(target) {
  const isFolder = statSync(target, { throwIfNoEntry: false })?.isDirectory();
  if (!isFolder && !parseRepo(target)) stop(`No folder called ${target}, and it is not a GitHub repo like owner/name.`);

  const { report, title } = isFolder ? checkFolder(target) : await checkRepo(target);
  const color = process.stdout.isTTY && !process.env.NO_COLOR;
  if (values.json) print(JSON.stringify(report, null, 2));
  else if (values.prompt) print(toPrompt(report));
  else if (values.ics) print(toCalendar(report, { title }));
  else print(toText(report, { title, color }));

  const failing = values['fail-on'] === 'soon' ? report.expired.length + report.soon.length : report.expired.length;
  process.exitCode = failing > 0 ? 1 : 0;
}

function checkFolder(folder) {
  const session = createScanner(options).start();
  for (const file of folderFiles(folder)) session.add(file);
  return { report: session.finish(), title: basename(resolve(folder)) };
}

async function checkRepo(target) {
  const showProgress = process.stderr.isTTY;
  for await (const event of scanRepo(target, { ...options, maxMs: 600_000 })) {
    if (event.type === 'error') stop(event.message);
    if (event.type === 'progress' && showProgress) process.stderr.write(`\r\u001b[K  ${event.files} files  ${event.path.slice(-60)}`);
    if (event.type === 'done') {
      if (showProgress) process.stderr.write('\r\u001b[K');
      return { report: event.report, title: event.repo };
    }
  }
}

function hook() {
  const message = checkEdit(readFileSync(0, 'utf8'), options);
  if (!message) return;
  process.stderr.write(`${message}\n`);
  process.exitCode = 2; // tells the agent to read the message
}

function print(text) {
  process.stdout.write(`${text}\n`);
}

function stop(message) {
  process.stderr.write(`${message}\n`);
  process.exit(2);
}
