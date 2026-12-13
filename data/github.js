// GitHub Actions versions and runner images that GitHub has switched off or given an end date.
// Checked by hand against GitHub's own notices on 14 Dec 2026.
const changelog = (slug) => `https://github.blog/changelog/${slug}/`;
const notice = (number) => `https://github.com/actions/runner-images/issues/${number}`;

export const actions = [
  { names: ['actions/upload-artifact'], majors: [1, 2], ends: '2024-06-30', replacement: 'v7', source: changelog('2024-02-13-deprecation-notice-v1-and-v2-of-the-artifact-actions') },
  { names: ['actions/download-artifact'], majors: [1, 2], ends: '2024-06-30', replacement: 'v8', source: changelog('2024-02-13-deprecation-notice-v1-and-v2-of-the-artifact-actions') },
  { names: ['actions/upload-artifact'], majors: [3], ends: '2025-01-30', replacement: 'v7', source: changelog('2024-04-16-deprecation-notice-v3-of-the-artifact-actions') },
  { names: ['actions/download-artifact'], majors: [3], ends: '2025-01-30', replacement: 'v8', source: changelog('2024-04-16-deprecation-notice-v3-of-the-artifact-actions') },
  { names: ['actions/cache'], majors: [1, 2], ends: '2025-03-01', replacement: 'v6', source: changelog('2024-12-05-notice-of-upcoming-releases-and-breaking-changes-for-github-actions') },
];

export const runners = [
  { names: ['ubuntu-20.04'], ends: '2025-04-15', replacement: 'ubuntu-24.04', source: notice(11101) },
  { names: ['ubuntu-22.04', 'ubuntu-22.04-arm'], ends: '2027-04-17', replacement: 'ubuntu-24.04', source: notice(14254) },
  { names: ['windows-2019'], ends: '2025-06-30', replacement: 'windows-2025', source: notice(12045) },
  { names: ['macos-12', 'macos-12-large', 'macos-12-xlarge'], ends: '2024-12-03', replacement: 'macos-26', source: notice(10721) },
  { names: ['macos-13', 'macos-13-large', 'macos-13-xlarge'], ends: '2025-12-08', replacement: 'macos-26', source: notice(13046) },
  { names: ['macos-14', 'macos-14-large', 'macos-14-xlarge'], ends: '2026-11-02', replacement: 'macos-26', source: notice(13518) },
  { names: ['macos-15', 'macos-15-large', 'macos-15-xlarge', 'macos-15-intel'], ends: '2027-11-29', replacement: 'macos-26', source: notice(15456) },
];
