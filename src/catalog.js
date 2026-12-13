// Answers one question: what do we know about the end of this exact thing?
import { PRODUCTS } from './products.js';
import { matchCycle } from './versions.js';
import { daysBetween } from './dates.js';

const PROVIDERS = { openai: 'OpenAI', anthropic: 'Anthropic', google: 'Google' };

// What happens on the end date, [before, after] it.
const CONSEQUENCES = {
  model: (who) => ['Requests will fail from this date.', `${who} no longer accepts requests for this model.`],
  rerouted: (who, next) => [`${who} will send these requests to ${next}.`, `${who} now sends these requests to ${next}.`],
  action: () => ['Workflows that use it will fail from this date.', 'Workflows that use it fail.'],
  runner: () => ['GitHub will stop running jobs on this image.', 'GitHub no longer runs jobs on this image.'],
  product: () => ['Security fixes stop on this date.', 'It gets no more security fixes.'],
};

export function createCatalog({ models, modelSources, actions, runners, products, today }) {
  const modelsById = new Map(models.map((m) => [m.id, m]));
  const hasEnded = (ends) => ends === true || (typeof ends === 'string' && ends <= today);

  // Vendors' older notices point at models that have since expired too, so follow the trail to one that lasts.
  function lastingReplacement(model) {
    const seen = new Set([model.id]);
    let name = model.replacement;
    while (modelsById.get(name)?.replacement && !seen.has(name)) {
      seen.add(name);
      name = modelsById.get(name).replacement;
    }
    return name && !hasEnded(modelsById.get(name)?.ends) ? name : null;
  }

  function fact({ product, version, name, category, ends, effect, replacement, source, sentences }) {
    const ended = hasEnded(ends);
    return {
      key: `${product}:${version}`, category, name, ended, effect, replacement, source,
      ends: typeof ends === 'string' ? ends : null,
      daysLeft: typeof ends === 'string' ? daysBetween(today, ends) : null,
      consequence: sentences[ended ? 1 : 0],
    };
  }

  function lookupModel(version) {
    const model = modelsById.get(version);
    if (!model) return null;
    const who = PROVIDERS[model.provider];
    const replacement = lastingReplacement(model);
    return fact({
      product: 'ai-model', version, name: version, category: 'AI model', ends: model.ends, replacement,
      effect: model.rerouted ? 'rerouted' : 'breaks',
      source: { name: who, url: model.source ?? modelSources[model.provider] },
      sentences: model.rerouted ? CONSEQUENCES.rerouted(who, model.replacement) : CONSEQUENCES.model(who),
    });
  }

  function lookupAction(version) {
    const [name, major] = version.split('@');
    const entry = actions.find((a) => a.names.includes(name) && a.majors.includes(Number(major)));
    return entry && fact({
      product: 'github-action', version, name: `${name}@v${major}`, category: 'GitHub Action', ends: entry.ends, effect: 'breaks',
      replacement: `${name}@${entry.replacement}`, source: { name: 'GitHub', url: entry.source }, sentences: CONSEQUENCES.action(),
    });
  }

  function lookupRunner(version) {
    const entry = runners.find((r) => r.names.includes(version));
    return entry && fact({
      product: 'github-runner', version, name: version, category: 'Runner image', ends: entry.ends, effect: 'breaks',
      replacement: entry.replacement, source: { name: 'GitHub', url: entry.source }, sentences: CONSEQUENCES.runner(),
    });
  }

  function lookupProduct(product, version) {
    const cycles = products[product] ?? [];
    const cycle = cycles.find((c) => c.cycle === version) ?? matchCycle(cycles, version);
    if (!cycle || cycle.ends === false) return null;
    const { label, category } = PRODUCTS[product];
    const best = bestSupported(cycles, cycle);
    return fact({
      product, version: cycle.cycle, name: `${label} ${cycle.cycle}`, category, ends: cycle.ends, effect: 'unsupported',
      replacement: best && `${label} ${best.cycle}`,
      source: { name: 'endoflife.date', url: `https://endoflife.date/${product}` }, sentences: CONSEQUENCES.product(),
    });
  }

  // The supported release with the most time left, staying on long-term releases where the product has them.
  function bestSupported(cycles, current) {
    const family = (c) => /^[a-z]*/.exec(c.cycle)[0]; // Lambda: nodejs16.x is replaced by nodejs24.x, not python3.15
    const longTerm = (c) => c.lts === true || (typeof c.lts === 'string' && c.lts <= today);
    const supported = cycles.filter((c) => !hasEnded(c.ends) && family(c) === family(current));
    const candidates = supported.some(longTerm) ? supported.filter(longTerm) : supported;
    const timeLeft = (c) => (c.ends === false ? '9999' : c.ends);
    return candidates.toSorted((a, b) => timeLeft(b).localeCompare(timeLeft(a)))[0] ?? null;
  }

  return {
    today,
    lookup({ product, version }) {
      if (product === 'ai-model') return lookupModel(version);
      if (product === 'github-action') return lookupAction(version) ?? null;
      if (product === 'github-runner') return lookupRunner(version) ?? null;
      return lookupProduct(product, version);
    },
  };
}
