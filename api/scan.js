// GET /api/scan?repo=owner/name
import { scanRepo } from '../src/scan-repo.js';
import { eventStream } from '../src/event-stream.js';

export function GET(request) {
  const repo = new URL(request.url).searchParams.get('repo') ?? '';
  return new Response(eventStream(scanRepo(repo, { maxMs: 45_000 })), {
    headers: { 'content-type': 'application/x-ndjson; charset=utf-8', 'cache-control': 'no-store' },
  });
}
