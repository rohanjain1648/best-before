// Reads a scan from the server, one JSON event per line. If the connection drops, it starts the scan again, once.
export async function* scanEvents(repo, { signal, fetch = globalThis.fetch } = {}) {
  for (let attempt = 1; ; attempt++) {
    try {
      return yield* readOnce(repo, signal, fetch);
    } catch (error) {
      if (attempt === 2 || signal?.aborted) throw error;
    }
  }
}

async function* readOnce(repo, signal, fetch) {
  const response = await fetch(`/api/scan?repo=${encodeURIComponent(repo)}`, { signal });
  if (!response.ok) throw new Error(`The server answered ${response.status}`);
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let rest = '';
  for (;;) {
    const { done, value } = await reader.read();
    if (done) throw new Error('The scan ended without a result');
    const lines = (rest + value).split('\n');
    rest = lines.pop();
    for (const line of lines) {
      const event = JSON.parse(line);
      yield event;
      if (event.type === 'done' || event.type === 'error') return;
    }
  }
}
