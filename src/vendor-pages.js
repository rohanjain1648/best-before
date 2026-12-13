// Reads model end dates from the vendors' own deprecation pages.
// Every parser returns [{ id, provider, ends, replacement, rerouted? }].
import { parseLongDate } from './dates.js';

// Names such as "ada" or "davinci" are ordinary words, so only names with a digit are safe to search for.
const isModelName = (name) => /^[a-z][a-z0-9.-]*$/.test(name) && /\d/.test(name);
const quotedNames = (cell) => [...cell.matchAll(/`([^`]+)`/g)].map((m) => m[1]);
const firstModelName = (cell) => quotedNames(cell).find((name) => /^[a-z][a-z0-9]*(?:[.-][a-z0-9]+)+$/.test(name)) ?? null;

const markdownRows = (page) =>
  page.split('\n')
    .filter((line) => line.startsWith('|'))
    .map((line) => line.split('|').slice(1, -1).map((cell) => cell.trim()));

export function parseAnthropic(page) {
  const rows = markdownRows(page);
  const replacements = new Map(
    rows.filter((r) => r.length === 3 && parseLongDate(r[0])).map((r) => [firstModelName(r[1]), firstModelName(r[2])]),
  );
  const ends = new Map();
  for (const row of rows) {
    if (row.length === 4 && isModelName(row[0]) && /^(Retired|Deprecated)$/.test(row[1])) {
      const date = parseLongDate(row[3]);
      if (date) ends.set(row[0], date);
    }
    if (row.length === 3 && parseLongDate(row[0]) && firstModelName(row[1])) {
      ends.set(firstModelName(row[1]), parseLongDate(row[0]));
    }
  }
  const models = [];
  for (const [id, date] of ends) {
    const model = { id, provider: 'anthropic', ends: date, replacement: replacements.get(id) ?? null };
    models.push(model);
    // "This retirement includes claude-sonnet-4-5, the same model's ID without a date."
    const undated = /^(claude-(?:opus|sonnet|haiku)-\d+-\d+)-\d{8}$/.exec(id)?.[1];
    if (undated && !ends.has(undated)) models.push({ ...model, id: undated });
  }
  return models;
}

export function parseOpenAI(page) {
  const models = new Map();
  for (const row of markdownRows(page)) {
    const date = row.length >= 4 ? parseLongDate(row[0]) : null;
    if (!date || row[1].startsWith('Fine-tuning')) continue;
    const replacementCell = row.length >= 5 ? row[3] : row[2];
    for (const id of quotedNames(row[1]).filter(isModelName)) {
      if (!models.has(id)) models.set(id, { id, provider: 'openai', ends: date, replacement: firstModelName(replacementCell) });
    }
  }
  return [...models.values()];
}

export function parseGoogle(page) {
  const models = [];
  for (const table of page.split('{% table %}').slice(1)) {
    const rows = table.split('{% /table %}')[0].split(/\n\s*---\s*\n/);
    for (const row of rows) {
      const cells = row.split(/(?:^|\n)\s*\*(?: |\n|$)/).slice(1).map((c) => c.replace(/\s+/g, ' ').trim());
      const id = cells[0] && quotedNames(cells[0])[0];
      const date = cells[2] && parseLongDate(cells[2]);
      if (!id || !isModelName(id) && !/^[a-z]+(-[a-z]+)+$/.test(id) || !date) continue;
      const advice = cells[3] ?? '';
      const model = { id, provider: 'google', ends: date, replacement: advice.startsWith('None') ? null : firstModelName(advice) };
      if (/\broutes?\b/.test(advice)) model.rerouted = true;
      models.push(model);
    }
  }
  return models;
}
