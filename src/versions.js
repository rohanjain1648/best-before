// Finds the release line ("cycle") a version belongs to: 18.17.0 -> 18, 3.10.4 -> 3.10.
export function matchCycle(cycles, version) {
  const wanted = String(version).trim().toLowerCase().replace(/^v/, '');
  if (!wanted) return null;

  if (!/^\d/.test(wanted)) {
    return cycles.find((c) => c.codename?.toLowerCase().split(' ')[0] === wanted) ?? null;
  }

  const parts = wanted.split('.');
  for (let length = parts.length; length > 0; length--) {
    const line = parts.slice(0, length).join('.');
    const match = cycles.find((c) => c.cycle === line);
    if (match) return match;
  }

  // "redis:6" is a loose tag: it installs the newest 6.x.
  const newer = cycles.filter((c) => c.cycle.startsWith(`${wanted}.`));
  return newer.sort((a, b) => compareVersions(b.cycle, a.cycle))[0] ?? null;
}

// The version a package range is pinned to, or null when the range only sets a minimum.
export function pinnedVersion(range) {
  const match = /^\s*(?:\^|~>|~=|~|==?|v)?\s*(\d+(?:\.\d+)*)(?:\.[x*])?(?:[-+][\w.]+)?\s*$/.exec(range);
  return match ? match[1] : null;
}

export function compareVersions(a, b) {
  const left = a.split('.').map(Number);
  const right = b.split('.').map(Number);
  for (let i = 0; i < Math.max(left.length, right.length); i++) {
    const difference = (left[i] ?? 0) - (right[i] ?? 0);
    if (difference !== 0) return difference;
  }
  return 0;
}
