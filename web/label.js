// Draws the "Expiry Facts" label. Repo content is untrusted, so it is only ever added as text.
import { formatDate, howLong } from '../src/dates.js';

const SHOWN_PLACES = 4;

export function el(tag, attributes = {}, ...children) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) {
    if (name.startsWith('on')) node.addEventListener(name.slice(2), value);
    else if (value !== false && value != null) node.setAttribute(name, value === true ? '' : value);
  }
  node.append(...children.flat().filter((child) => child != null && child !== false));
  return node;
}

const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;
const stopped = (item) => item.effect !== 'unsupported';

function placeLink(scan, place) {
  const path = place.path.split('/').map(encodeURIComponent).join('/');
  const plain = /\.(md|mdx|ipynb)$/.test(place.path) ? '?plain=1' : ''; // rendered files have no line numbers
  return el('a', { href: `https://github.com/${scan.repo}/blob/${scan.commit ?? 'HEAD'}/${path}${plain}#L${place.line}` }, `${place.path}:${place.line}`);
}

function places(scan, item) {
  const total = item.placeCount ?? item.places.length;
  const row = (place) => el('li', {}, placeLink(scan, place), el('code', {}, place.text));
  const list = el('ul', { class: 'places' }, item.places.slice(0, SHOWN_PLACES).map(row));
  const rest = item.places.slice(SHOWN_PLACES);
  if (rest.length === 0) return [list];
  const more = el('button', {
    type: 'button', class: 'plain',
    onclick: () => {
      const rows = rest.map(row);
      list.append(...rows);
      if (total > item.places.length) list.append(el('li', {}, `And ${total - item.places.length} more. Run it in a terminal to see every one.`));
      more.remove();
      rows[0].querySelector('a').focus();
    },
  }, `Show all ${total} places`);
  return [list, more];
}

export function itemRow(scan, item, { open = false, fresh = false } = {}) {
  const total = item.placeCount ?? item.places.length;
  return el('li', { class: fresh ? 'fresh' : false },
    el('details', { open },
      el('summary', {},
        el('span', { class: 'name' }, item.name),
        el('span', { class: 'quiet' }, item.ended ? plural(total, 'place') : `${item.daysLeft} days left`),
        el('span', { class: item.ended ? 'date expired' : 'date soon' },
          el('span', { class: 'visually-hidden' }, item.ended ? 'ended ' : 'ends '),
          item.ends ? el('time', { datetime: item.ends }, formatDate(item.ends)) : 'no date')),
      el('div', { class: 'more' },
        el('p', {},
          item.consequence, ' ',
          item.replacement && el('strong', {}, `Use ${item.replacement}.`), ' ',
          el('a', { href: item.source.url }, `See ${item.source.name}`)),
        places(scan, item))));
}

const bar = (size) => el('div', { class: `bar ${size}`, 'aria-hidden': 'true' });

function group(scan, title, items, options) {
  if (items.length === 0) return null;
  return el('div', { class: 'group' },
    el('h4', {}, title, ' ', el('span', {}, String(items.length))),
    el('ul', { class: 'rows' }, items.map((item, index) => itemRow(scan, item, { open: options?.openFirst && index === 0 }))));
}

const heading = (text, count, size) => el('h3', { class: size }, el('span', {}, text), el('span', {}, String(count)));

// The finished label.
export function reportLabel(scan, { note } = {}) {
  const { expired, soon, later, mentions, files, checkedOn } = scan.report;
  const next = later[0];
  return [
    el('p', { class: 'serving' }, plural(files, 'file'), ' read', note && `. ${note}`),
    el('p', { class: 'repo' }, el('span', {}, 'Repo'), el('a', { href: `https://github.com/${scan.repo}` }, scan.repo)),
    bar('thick'),
    heading('Expired', expired.length, 'big'),
    expired.length === 0 && el('p', { class: 'good' }, 'Nothing has expired.', next && ` Next to go is ${next.name}, ${howLong(next.daysLeft)}.`),
    group(scan, 'Stopped working', expired.filter(stopped), { openFirst: true }),
    group(scan, 'No more security fixes', expired.filter((i) => !stopped(i)), { openFirst: !expired.some(stopped) }),
    soon.length > 0 && [bar('medium'), heading('Ending soon', soon.length), el('ul', { class: 'rows' }, soon.map((i) => itemRow(scan, i)))],
    bar('thick'),
    mentions.length > 0 && el('p', { class: 'small' }, `Also named in docs, tests, comments or old migrations: ${mentions.map((i) => i.name).join(', ')}.`),
    scan.partial && el('p', { class: 'small' }, 'This repo is very large, so only part of it was read. Run Best Before in a terminal to read all of it.'),
    el('p', { class: 'small' }, `End dates last checked ${formatDate(checkedOn)}.`),
  ].flat().filter(Boolean);
}

// The label while files are still being read. Returns functions that fill it in.
export function liveLabel(scan) {
  const files = el('span', {}, '0 files');
  const reading = el('span', { class: 'reading' }, 'Waiting for GitHub');
  const counts = { expired: el('span', {}, '0'), soon: el('span', {}, '0') };
  const lists = { expired: el('ul', { class: 'rows' }), soon: el('ul', { class: 'rows' }) };
  const nodes = [
    el('p', { class: 'serving' }, files, ' read'),
    el('p', { class: 'repo' }, el('span', {}, 'Repo'), el('span', {}, scan.repo)),
    bar('thick'),
    el('h3', { class: 'big' }, el('span', {}, 'Expired'), counts.expired), lists.expired,
    bar('medium'),
    el('h3', {}, el('span', {}, 'Ending soon'), counts.soon), lists.soon,
    bar('thick'),
    el('p', { class: 'small' }, reading),
  ];
  return {
    nodes,
    progress(event) {
      files.textContent = plural(event.files, 'file');
      reading.textContent = `Looking at ${event.path}`;
    },
    found(item) {
      const list = item.ended ? 'expired' : 'soon';
      lists[list].prepend(itemRow(scan, item, { fresh: true }));
      counts[list].textContent = String(lists[list].children.length);
    },
  };
}
