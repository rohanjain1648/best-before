// Models that ended before the vendors' current deprecation pages begin. Checked by hand on 14 Dec 2026.
const source = 'https://ai.google.dev/gemini-api/docs/changelog'; // entry dated September 29, 2025
export const olderModels = ['gemini-1.5-pro', 'gemini-1.5-flash', 'gemini-1.5-flash-8b']
  .map((id) => ({ id, provider: 'google', ends: '2025-09-29', replacement: null, source }));
