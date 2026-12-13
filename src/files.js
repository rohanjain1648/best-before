// Decides which files are worth reading and what kind of place each one is.
const SKIPPED_FOLDERS = /(^|\/)(node_modules|bower_components|vendor|third_party|dist|build|out|target|coverage|\.git|\.next|\.venv|venv|site-packages|__pycache__)\//;
const LOCK_FILES = /(^|\/)(package-lock\.json|npm-shrinkwrap\.json|pnpm-lock\.yaml|yarn\.lock|bun\.lockb?|poetry\.lock|uv\.lock|Pipfile\.lock|Gemfile\.lock|composer\.lock|Cargo\.lock|go\.sum)$/;
const TEXT_NAMES = /(^|\/)(Dockerfile|Containerfile|Makefile|Procfile|Gemfile|Rakefile|Jenkinsfile|\.nvmrc|\.node-version|\.python-version|\.ruby-version|\.tool-versions)(\.[\w-]+)?$|(^|\/)\.env[\w.-]*$/;
const TEXT_EXTENSIONS = /\.(jsx?|tsx?|[cm][jt]s|py|ipynb|rb|go|rs|java|kts?|cs|fs|php|swift|scala|exs?|clj|dart|lua|r|jl|c|h|cc|cpp|hpp|sh|bash|zsh|fish|ps1|ya?ml|jsonc?|json5|toml|ini|cfg|conf|properties|env|tf|tfvars|hcl|bicep|sql|graphql|vue|svelte|astro|html?|mdx?|rst|adoc|txt|dockerfile)$/i;
const MAX_BYTES = 512 * 1024;

const TEST_FOLDERS = /(^|\/)(tests?|__tests__|specs?|e2e|fixtures|__fixtures__|mocks|__mocks__|testdata|cassettes|snapshots|__snapshots__)\//i;
const TEST_NAMES = /(^|\/)(test_[^/]+\.py|conftest\.py)$|[._-](test|spec)\.[a-z]+$/i;
const MIGRATIONS = /(^|\/)migrations?\//i;
const DOCS = /\.(mdx?|rst|adoc|txt)$/i;
const CONFIG_IN_TXT = /(^|\/)(requirements[\w.-]*|runtime)\.txt$/i;

export function shouldRead(path, size) {
  if (size > MAX_BYTES || SKIPPED_FOLDERS.test(path) || LOCK_FILES.test(path) || /\.min\.\w+$/.test(path)) return false;
  return TEXT_NAMES.test(path) || TEXT_EXTENSIONS.test(path);
}

export function placeKind(path) {
  if (TEST_FOLDERS.test(path)) return 'tests';
  if (!path.startsWith('.github/') && TEST_NAMES.test(path)) return 'tests';
  if (MIGRATIONS.test(path)) return 'history';
  if (DOCS.test(path) && !CONFIG_IN_TXT.test(path)) return 'docs';
  return 'code';
}

// Reads a .bestbeforeignore file: one folder ("data/"), file, or pattern with * per line.
export function ignoreRules(text) {
  const rules = text.split(/\r?\n/).map((line) => line.trim()).filter((line) => line && !line.startsWith('#'))
    .map((rule) => {
      const pattern = rule.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replaceAll('*', '[^/]*');
      return new RegExp(`(^|/)${pattern}${rule.endsWith('/') ? '' : '(/|$)'}`);
    });
  return (path) => rules.some((rule) => rule.test(path));
}
