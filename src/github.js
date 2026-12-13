// Downloads a public GitHub repo as one archive and reads its files as they arrive, without writing anything to disk.
export function parseRepo(input) {
  const text = input.trim().replace(/^git@github\.com:/, 'github.com/').replace(/\/+$/, '');
  const onGitHub = /^(?:https?:\/\/)?(?:www\.)?github\.com\//.exec(text);
  const parts = text.slice(onGitHub?.[0].length ?? 0).split('/');
  if (!onGitHub && parts.length !== 2) return null;

  const [owner, name = '', view, branch] = parts;
  const repo = name.replace(/\.git$/, '');
  if (!/^[a-z\d][a-z\d-]{0,38}$/i.test(owner) || !/^[\w.-]{1,100}$/.test(repo) || /^\.+$/.test(repo)) return null;
  const ref = /^(tree|blob)$/.test(view ?? '') && /^[\w.-]+$/.test(branch ?? '') ? branch : 'HEAD';
  return { owner, repo, ref };
}

export async function downloadRepo({ owner, repo, ref }, fetch) {
  const response = await fetch(`https://codeload.github.com/${owner}/${repo}/tar.gz/${ref}`);
  if (!response.ok) return { status: response.status };
  return { status: 200, entries: readTar(response.body.pipeThrough(new DecompressionStream('gzip'))) };
}

class ByteReader {
  #reader;
  #chunk = new Uint8Array(0);
  #offset = 0;
  constructor(stream) { this.#reader = stream.getReader(); }

  async #available() {
    while (this.#offset === this.#chunk.length) {
      const { done, value } = await this.#reader.read();
      if (done) return 0;
      this.#chunk = value;
      this.#offset = 0;
    }
    return this.#chunk.length - this.#offset;
  }

  // Returns exactly `size` bytes, or null when the stream ends first.
  async take(size) {
    const bytes = new Uint8Array(size);
    for (let filled = 0; filled < size;) {
      const step = Math.min(await this.#available(), size - filled);
      if (step === 0) return null;
      bytes.set(this.#chunk.subarray(this.#offset, this.#offset + step), filled);
      this.#offset += step;
      filled += step;
    }
    return bytes;
  }

  async skip(size) {
    for (let left = size; left > 0;) {
      const step = Math.min(await this.#available(), left);
      if (step === 0) return;
      this.#offset += step;
      left -= step;
    }
  }

  cancel() { return this.#reader.cancel(); }
}

const decoder = new TextDecoder();
const cString = (bytes) => decoder.decode(bytes.subarray(0, bytes.includes(0) ? bytes.indexOf(0) : bytes.length));
const paxValue = (bytes, key) => new RegExp(`(?:^|\\n)\\d+ ${key}=([^\\n]*)`).exec(decoder.decode(bytes))?.[1];

// Yields { path, size, read() } for each file. Files that are not read are skipped without being kept in memory.
async function* readTar(stream) {
  const reader = new ByteReader(stream);
  let commit;
  let longPath;
  try {
    for (;;) {
      const header = await reader.take(512);
      if (!header || header[0] === 0) return;
      const size = parseInt(cString(header.subarray(124, 136)).trim() || '0', 8);
      const padding = (512 - (size % 512)) % 512;
      const type = String.fromCharCode(header[156] || 48);

      if (type === 'g' || type === 'x' || type === 'L') {
        const body = await reader.take(size);
        await reader.skip(padding);
        if (!body) return;
        if (type === 'g') commit = paxValue(body, 'comment');
        else longPath = type === 'L' ? cString(body) : paxValue(body, 'path') ?? longPath;
        continue;
      }

      const prefix = cString(header.subarray(345, 500));
      const fullPath = longPath ?? (prefix ? `${prefix}/` : '') + cString(header.subarray(0, 100));
      longPath = undefined;
      let wasRead = false;
      if (type === '0') {
        yield {
          commit, size,
          path: fullPath.slice(fullPath.indexOf('/') + 1), // the archive wraps everything in one folder
          async read() {
            wasRead = true;
            const body = await reader.take(size);
            return body ? decoder.decode(body) : '';
          },
        };
      }
      if (!wasRead) await reader.skip(size);
      await reader.skip(padding);
    }
  } finally {
    await reader.cancel().catch(() => {});
  }
}
