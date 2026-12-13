// Turns files into a report: what has expired, what ends soon, and where each one is.
import { models, sources, checkedOn } from '../data/models.js';
import { olderModels } from '../data/older-models.js';
import { products } from '../data/products.js';
import { actions, runners } from '../data/github.js';
import { createCatalog } from './catalog.js';
import { detect } from './detect.js';
import { placeKind } from './files.js';
import { todayISO } from './dates.js';

const IGNORE_LINE = /best-before: ?ignore/;
const COMMENT_LINE = /^\s*(?:\/\/|\/?\*|<!--|#(?!!|define))/;
const EFFECT_ORDER = ['breaks', 'rerouted', 'unsupported'];

export function createScanner({ today = todayISO(), soonDays = 90 } = {}) {
  const allModels = [...models, ...olderModels];
  const modelNames = new Set(allModels.map((m) => m.id));
  const catalog = createCatalog({ models: allModels, modelSources: sources, actions, runners, products, today });

  function factsFor(use) {
    if (!use.matrix) return [catalog.lookup(use)].filter(Boolean);
    const facts = use.matrix.map((version) => catalog.lookup({ ...use, version }));
    return facts.every((f) => f?.ended) ? facts : []; // testing old versions next to current ones is deliberate
  }

  function start() {
    const items = new Map();
    let files = 0;

    return {
      // Returns the items this file adds to the report for the first time.
      add(file) {
        files++;
        const fresh = [];
        let lines;
        let isOutput;
        for (const use of detect(file, modelNames)) {
          lines ??= file.text.split(/\r?\n/);
          isOutput ??= file.path.endsWith('.ipynb') ? notebookOutput(lines) : () => false;
          const text = lines[use.line - 1] ?? '';
          if (IGNORE_LINE.test(text)) continue;
          const fileKind = placeKind(file.path);
          const kind = fileKind !== 'code' ? fileKind : isOutput(use.line) ? 'output' : COMMENT_LINE.test(text) ? 'comment' : 'code';
          for (const fact of factsFor(use)) {
            const item = items.get(fact.key) ?? { ...fact, places: [] };
            const wasInUse = isInUse(item);
            items.set(fact.key, item);
            item.places.push({ path: file.path, line: use.line, text: text.trim().slice(0, 160), kind });
            if (!wasInUse && isInUse(item)) fresh.push(item);
          }
        }
        return fresh;
      },

      finish() {
        const all = [...items.values()];
        for (const item of all) item.places.sort((a, b) => (b.kind === 'code') - (a.kind === 'code'));
        const inUse = all.filter(isInUse);
        const isSoon = (i) => !i.ended && i.daysLeft <= soonDays;
        const bySoonest = (a, b) => a.daysLeft - b.daysLeft;
        return {
          today, checkedOn, files,
          expired: inUse.filter((i) => i.ended).sort(byEffectThenNewest),
          soon: inUse.filter(isSoon).sort(bySoonest),
          later: inUse.filter((i) => !i.ended && !isSoon(i)).sort(bySoonest),
          mentions: all.filter((i) => !isInUse(i) && (i.ended || isSoon(i))).sort(byEffectThenNewest),
        };
      },
    };
  }

  return { today, start };
}

// A saved notebook lists each cell's "outputs" before its "source".
function notebookOutput(lines) {
  let inside = false;
  const flags = lines.map((line) => {
    if (/^\s*"outputs": \[/.test(line)) inside = true;
    else if (/^\s*"source": /.test(line)) inside = false;
    return inside;
  });
  return (line) => flags[line - 1];
}

const isInUse = (item) => item.places.some((p) => p.kind === 'code');

function byEffectThenNewest(a, b) {
  return EFFECT_ORDER.indexOf(a.effect) - EFFECT_ORDER.indexOf(b.effect) || (b.ends ?? '').localeCompare(a.ends ?? '');
}
