import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const css = readFileSync(new URL('../web/style.css', import.meta.url), 'utf8');

const colour = (name) => {
  const hex = new RegExp(`--${name}: #([0-9a-f]{3,6});`).exec(css)[1];
  return hex.length === 3 ? [...hex].map((c) => c + c).join('') : hex;
};
const luminance = (hex) => {
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
};

test('all text has enough contrast to read (WCAG AA is 4.5)', () => {
  const pairs = [['print', 'sticker'], ['print', 'label'], ['expired', 'label'], ['quiet', 'label'], ['quiet', 'sticker']];
  for (const [text, background] of pairs) {
    const ratio = contrast(colour(text), colour(background));
    assert.ok(ratio >= 4.5, `${text} on ${background} is only ${ratio.toFixed(2)}`);
  }
  const placeholder = /::placeholder \{ color: #([0-9a-f]{6})/.exec(css)[1];
  assert.ok(contrast(placeholder, colour('label')) >= 4.5);
});

test('every field has a label, and errors and progress are announced', () => {
  for (const [, id] of html.matchAll(/<input id="([\w-]+)"/g)) assert.match(html, new RegExp(`<label for="${id}"`));
  assert.match(html, /id="problem"[^>]*role="alert"/);
  assert.match(html, /aria-describedby="problem"/);
  assert.match(html, /id="status"[^>]*role="status"/);
});

test('the page has a language, one main heading and no skipped heading level', () => {
  assert.match(html, /<html lang="en">/);
  const levels = [...html.matchAll(/<h([1-6])/g)].map((m) => Number(m[1]));
  assert.equal(levels.filter((l) => l === 1).length, 1);
  levels.forEach((level, i) => assert.ok(i === 0 || level <= levels[i - 1] + 1, `h${levels[i - 1]} is followed by h${level}`));
});

test('keyboard users can skip to the results and always see where they are', () => {
  assert.match(html, /<a class="skip" href="#facts">/);
  assert.match(css, /:focus-visible \{ outline: 3px solid/);
});

test('the only animation is switched off for people who ask for less motion', () => {
  const [before] = css.split('@media (prefers-reduced-motion: no-preference)');
  assert.doesNotMatch(before, /animation:|transition:|scroll-behavior/);
});

test('repo content is only ever added to the page as text', () => {
  for (const file of ['app.js', 'label.js']) {
    assert.doesNotMatch(readFileSync(new URL(`../web/${file}`, import.meta.url), 'utf8'), /innerHTML|insertAdjacentHTML|document\.write/);
  }
});

// npx fetches the package from GitHub again every time it runs: 13 seconds, against half a second for an installed copy.
test('the hook setup we publish does not download the tool again on every edit', () => {
  const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8');
  for (const [name, text] of [['README.md', readme], ['index.html', html]]) {
    assert.equal(/"command": "([^"]*hook)"/.exec(text)?.[1], 'best-before hook', `the command in ${name}`);
    assert.match(text, /npm (install --global|i -g) github:rohanjain1648\/best-before/, `${name} should say to install it first`);
  }
});

test('the sample project switches the hook on exactly as the README says', () => {
  const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8');
  const published = /```json\n([\s\S]*?)```/.exec(readme)[1];
  const sample = readFileSync(new URL('../examples/ticket-desk/.claude/settings.json', import.meta.url), 'utf8');
  assert.deepEqual(JSON.parse(sample), JSON.parse(published));
});
