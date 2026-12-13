// Saves one real scan as the example shown before anyone types. Run: node web/make-sample.js owner/repo
import { writeFile } from 'node:fs/promises';
import { scanRepo } from '../src/scan-repo.js';
import { eventStream } from '../src/event-stream.js';

const lines = (await new Response(eventStream(scanRepo(process.argv[2]))).text()).trim().split('\n');
const { repo, commit, report } = JSON.parse(lines.at(-1));
await writeFile(new URL('sample.js', import.meta.url), `// A real scan, saved by web/make-sample.js.\nexport default ${JSON.stringify({ repo, commit, report }, null, 1)};\n`);
console.log(`${repo}: ${report.expired.length} expired, ${report.soon.length} soon`);
