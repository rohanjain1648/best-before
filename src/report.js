// The three ways to hand over a report: text for people, a prompt for coding agents, a calendar for the team.
import { formatDate, howLong } from './dates.js';

const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;

export function endPhrase(item) {
  if (!item.ends) return 'ended';
  return `${item.ended ? 'ended' : 'ends'} ${formatDate(item.ends)}, ${howLong(item.daysLeft)}`;
}

export function toText(report, { title = 'This folder', color = false, maxPlaces = 5 } = {}) {
  const paint = (code, text) => (color ? `\u001b[${code}m${text}\u001b[0m` : text);
  const { expired, soon, later, mentions, files } = report;
  const read = `(${plural(files, 'file')} read)`;
  const lines = [''];

  if (expired.length + soon.length === 0) lines.push(paint('1;32', `${title}: nothing expired or ending soon`) + ` ${read}`);
  else lines.push(`${paint(1, `${title}: ${expired.length} expired, ${soon.length} ending soon`)} ${read}`);

  const section = (heading, items, mark, code) => {
    if (items.length === 0) return;
    const width = Math.max(...items.map((i) => i.name.length));
    lines.push('', paint(`1;${code}`, heading));
    for (const item of items) {
      lines.push(`  ${paint(code, mark)} ${paint(1, item.name.padEnd(width))}  ${endPhrase(item)}`);
      lines.push(`    ${item.consequence}${item.replacement ? ` Use ${item.replacement}.` : ''}`);
      for (const place of item.places.slice(0, maxPlaces)) lines.push(paint(2, `    ${place.path}:${place.line}`));
      if (item.places.length > maxPlaces) lines.push(paint(2, `    and ${item.places.length - maxPlaces} more`));
    }
  };
  section('Expired', expired, '✗', 31);
  section('Ending soon', soon, '!', 33);

  if (later.length > 0) lines.push('', `Later: ${later.map((i) => `${i.name} (${formatDate(i.ends)})`).join(', ')}`);
  if (mentions.length > 0) lines.push('', `Only in docs, tests, comments or old migrations: ${mentions.map((i) => i.name).join(', ')}`);
  lines.push('', paint(2, `End dates checked ${formatDate(report.checkedOn)}.`), '');
  return lines.join('\n');
}

export function toPrompt(report) {
  const items = [...report.expired, ...report.soon];
  if (items.length === 0) return 'Nothing in this repo has expired or ends soon.';
  const blocks = items.map((item, index) => {
    const when = item.ends ? ` (${item.ended ? 'ended' : 'ends'} ${formatDate(item.ends)})` : '';
    const fix = item.replacement ? `replace with ${item.replacement}` : 'choose a current replacement from the source';
    return [
      `${index + 1}. ${item.name}${when}: ${fix}`,
      `   ${item.consequence} Source: ${item.source.url}`,
      ...item.places.map((p) => `   - ${p.path}:${p.line}`),
    ].join('\n');
  });
  return [
    'These things in this repo have expired or end soon. Update each one.',
    '',
    blocks.join('\n\n'),
    '',
    'For each change: open the source first, since a replacement can need different parameters or have breaking changes.',
    'Then run the tests, and list anything you could not update and why.',
  ].join('\n');
}

export function toCalendar(report, { title = 'this repo' } = {}) {
  const escape = (text) => text.replace(/([\;,])/g, '\\$1').replace(/\n/g, '\\n');
  const compact = (iso) => iso.replaceAll('-', '');
  const events = [...report.soon, ...report.later].flatMap((item) => [
    'BEGIN:VEVENT',
    `UID:${item.key.replace(/[^\w.-]/g, '-')}-${compact(item.ends)}@best-before`,
    `DTSTAMP:${compact(report.today)}T000000Z`,
    `DTSTART;VALUE=DATE:${compact(item.ends)}`,
    `SUMMARY:${escape(`${item.name} ends (${title})`)}`,
    `DESCRIPTION:${escape(`${item.consequence}${item.replacement ? ` Use ${item.replacement}.` : ''} ${item.source.url}`)}`,
    'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${escape(`${item.name} ends in 2 weeks`)}`, 'TRIGGER:-P14D', 'END:VALARM',
    'END:VEVENT',
  ]);
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//best-before//EN', ...events, 'END:VCALENDAR', ''].join('\r\n');
}
