// Finds the things in one file that can expire. It only says what is there and where;
// the catalog decides whether it has ended.
// Returns [{ product, version, line, matrix? }].
import { PRODUCTS } from './products.js';
import { pinnedVersion } from './versions.js';

const productsBy = (field) =>
  new Map(Object.entries(PRODUCTS).flatMap(([id, p]) => [p[field] ?? []].flat().map((name) => [name, id])));
const IMAGES = productsBy('images');
const NPM = productsBy('npm');
const PYPI = productsBy('pypi');
const GEMS = productsBy('gem');
const COMPOSER = productsBy('composer');

const NODE_LTS = { argon: '4', boron: '6', carbon: '8', dubnium: '10', erbium: '12', fermium: '14', gallium: '16', hydrogen: '18', iron: '20', jod: '22', krypton: '24' };
const SETUP_INPUTS = { node: 'nodejs', python: 'python', ruby: 'ruby', go: 'go', php: 'php', dotnet: 'dotnet' };
const ASDF_TOOLS = { nodejs: 'nodejs', python: 'python', ruby: 'ruby', golang: 'go', php: 'php', postgres: 'postgresql', redis: 'redis', mysql: 'mysql', mongodb: 'mongodb' };

export function detect({ path, text }, modelNames) {
  const name = path.split('/').at(-1);
  const readers = [];

  if (/^(Dockerfile|Containerfile)(\..+)?$|\.dockerfile$/i.test(name)) readers.push(dockerfileReader());
  if (/\.ya?ml$/.test(name)) readers.push(composeImage);
  if (/(^|\/)\.github\/workflows\/[^/]+\.ya?ml$/.test(path)) readers.push(actionVersion, runnerImage, setupVersion);
  if (/^requirements[\w.-]*\.txt$/.test(name)) readers.push(pythonRequirement);
  if (name === 'Gemfile') readers.push(gemfileLine);
  if (VERSION_FILES[name]) readers.push(VERSION_FILES[name]);
  if (LAMBDA.test(text)) readers.push(lambdaRuntime);
  if (modelFamilies(modelNames).test(text)) readers.push(modelReader(modelNames, text));

  const uses = [];
  if (readers.length > 0) {
    text.split(/\r?\n/).forEach((content, index) => {
      for (const read of readers) {
        for (const use of read(content)) uses.push({ ...use, line: index + 1 });
      }
    });
  }
  if (name === 'package.json') uses.push(...packageJson(text));
  if (name === 'composer.json') uses.push(...composerJson(text));
  return uses.sort((a, b) => a.line - b.line);
}

const one = (product, version) => (product && version ? [{ product, version }] : []);

// --- AI models ---------------------------------------------------------------

const familyCache = new WeakMap();
// A cheap first check, so files that mention no model family are never read line by line.
function modelFamilies(modelNames) {
  if (!familyCache.has(modelNames)) {
    const families = new Set([...modelNames].map((m) => /^[a-z]+-|^[a-z]+\d/.exec(m)?.[0] ?? m));
    familyCache.set(modelNames, new RegExp(`\\b(?:${[...families].join('|')})`));
  }
  return familyCache.get(modelNames);
}

const PROVIDER_PREFIX = /^(?:openai|anthropic|google|gemini|google-gla|google_genai|models)[/:]/;
const COUNTS_TOKENS_ONLY = /tiktoken|encoding_?for_?model/i; // names a tokenizer; nothing is sent to the model

function modelReader(modelNames, text) {
  const isAboutModels = /model|openai|gpt|llm/i.test(text);
  return (line) => {
    if (COUNTS_TOKENS_ONLY.test(line)) return [];
    const uses = [];
    // The whole "word" is read, with its / : and @, so web addresses and cloud-specific names never half-match.
    for (const match of line.matchAll(/[A-Za-z0-9][\w.\-:@/]*/g)) {
      const name = match[0]
        .replace(/[.:\-@/]+$/, '')
        .replace(/^ft:([^:]+):.*$/, '$1')
        .replace(PROVIDER_PREFIX, '');
      if (!modelNames.has(name)) continue;
      if (!name.includes('-') && !(isAboutModels && isClearlyAModel(line, match.index, match[0]))) continue;
      uses.push({ product: 'ai-model', version: name });
    }
    return uses;
  };
}

// "o3" could be a variable or a compiler flag, so it needs quotes or a setting called "model" in front of it.
function isClearlyAModel(line, start, word) {
  const before = line.slice(0, start);
  const quoted = /["'`]$/.test(before) && /^["'`]/.test(line.slice(start + word.length));
  return quoted || /model\w*["']?\s*[:=]\s*$/i.test(before);
}

// --- Docker images -----------------------------------------------------------

function imageUse(reference) {
  const image = reference.replace(/@sha256:.*$/, '').replace(/^(?:docker\.io\/|public\.ecr\.aws\/docker\/)?(?:library\/)?/, '');
  const colon = image.lastIndexOf(':');
  const product = colon > 0 && IMAGES.get(image.slice(0, colon));
  if (!product) return [];
  const tag = image.slice(colon + 1);
  const hasCodeNames = product === 'debian' || product === 'ubuntu';
  return one(product, /^v?(\d+(?:\.\d+)*)/.exec(tag)?.[1] ?? (hasCodeNames ? tag.split('-')[0] : null));
}

function dockerfileReader() {
  const args = new Map();
  return (line) => {
    const arg = /^\s*ARG\s+(\w+)=["']?([^\s"']+)/i.exec(line);
    if (arg) args.set(arg[1], arg[2]);
    const from = /^\s*FROM\s+(?:--platform=\S+\s+)?(\S+)/i.exec(line);
    if (!from) return [];
    return imageUse(from[1].replace(/\$\{(\w+)(?::-([^}]*))?\}|\$(\w+)/g, (_, braced, fallback, bare) => args.get(braced ?? bare) ?? fallback ?? ''));
  };
}

function composeImage(line) {
  const match = /^\s*-?\s*(?:image|container):\s*["']?([^\s"'#]+)/.exec(line);
  return match ? imageUse(match[1]) : [];
}

// --- GitHub Actions ----------------------------------------------------------

function actionVersion(line) {
  const match = /uses:\s*["']?(actions\/[\w-]+)(?:\/[\w-]+)?@([\w.-]+)["']?(?:\s*#\s*(v?\d[\w.]*))?/.exec(line);
  if (!match) return [];
  const [, action, ref, comment] = match;
  const version = /^[0-9a-f]{40}$/.test(ref) ? comment : ref; // a pinned commit says its version in the comment
  const major = /^v?(\d+)/.exec(version ?? '')?.[1];
  return major ? one('github-action', `${action}@${major}`) : [];
}

function runnerImage(line) {
  if (/\buses:/.test(line)) return [];
  return [...line.matchAll(/(?<![\w.-])(?:ubuntu|macos|windows)-\d[\d.]*(?:-(?:arm|large|xlarge|intel))?(?![\w.-])/g)]
    .flatMap((m) => one('github-runner', m[0]));
}

function setupVersion(line) {
  const match = /^\s*-?\s*(node|python|ruby|go|php|dotnet)-version:\s*(.+?)\s*(?:#.*)?$/.exec(line);
  if (!match || match[2].includes('${{')) return [];
  const product = SETUP_INPUTS[match[1]];
  const versions = match[2].replace(/[[\]"']/g, ' ').split(/[\s,]+/).map((v) => pinnedVersion(v)).filter(Boolean);
  if (versions.length > 1) return [{ product, version: versions[0], matrix: versions }];
  return one(product, versions[0]);
}

// --- Version files and package managers --------------------------------------

const leadingVersion = (text) => /^(?:v|python-|ruby-)?(\d+(?:\.\d+)*)/.exec(text.trim())?.[1];
const nodeVersionFile = (line) => one('nodejs', NODE_LTS[/^lts\/(\w+)/.exec(line.trim())?.[1]] ?? leadingVersion(line));

const VERSION_FILES = {
  '.nvmrc': nodeVersionFile,
  '.node-version': nodeVersionFile,
  '.python-version': (line) => one('python', leadingVersion(line)),
  'runtime.txt': (line) => one('python', leadingVersion(line)),
  '.ruby-version': (line) => one('ruby', leadingVersion(line)),
  '.tool-versions': (line) => {
    const [tool, version = ''] = line.trim().split(/\s+/);
    return one(ASDF_TOOLS[tool], leadingVersion(version));
  },
};

function pythonRequirement(line) {
  const match = /^\s*([\w.-]+)(?:\[[^\]]*\])?\s*((?:==|~=)\s*[\d.]+)/.exec(line);
  return match ? one(PYPI.get(match[1].toLowerCase()), pinnedVersion(match[2])) : [];
}

function gemfileLine(line) {
  const ruby = /^\s*ruby\s+["']([^"']+)["']/.exec(line);
  if (ruby) return one('ruby', pinnedVersion(ruby[1]));
  const gem = /^\s*gem\s+["']([\w-]+)["']\s*,\s*["']([^"']+)["']/.exec(line);
  return gem ? one(GEMS.get(gem[1]), pinnedVersion(gem[2])) : [];
}

function parseJson(text) {
  try {
    return JSON.parse(text) ?? {};
  } catch {
    return {};
  }
}

const lineOfKey = (text, key) => text.slice(0, text.indexOf(`"${key}"`)).split('\n').length;

function packageUses(text, packages, known) {
  return Object.entries(packages ?? {}).flatMap(([name, range]) =>
    one(known.get(name), pinnedVersion(String(range))).map((use) => ({ ...use, line: lineOfKey(text, name) })));
}

function packageJson(text) {
  const { engines, dependencies, devDependencies } = parseJson(text);
  return [
    ...packageUses(text, { node: engines?.node ?? '' }, new Map([['node', 'nodejs']])),
    ...packageUses(text, dependencies, NPM),
    ...packageUses(text, devDependencies, NPM),
  ];
}

const composerJson = (text) => packageUses(text, parseJson(text).require, COMPOSER);

// --- AWS Lambda --------------------------------------------------------------

const LAMBDA = /runtime["']?\s*[:=]\s*["']?((?:nodejs|python|ruby|java|dotnet(?:core)?|go)\d[\w.]*)|\bRuntime\.(NODEJS|PYTHON|RUBY|JAVA|DOTNET)_(\d\w*)/i;

function lambdaRuntime(line) {
  const match = LAMBDA.exec(line);
  if (!match) return [];
  return one('aws-lambda', (match[1] ?? `${match[2]}${match[3].replaceAll('_', '.')}`).toLowerCase());
}
