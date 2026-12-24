/** The subset of SecureStore this needs, so it can be tested without a device. */
export type KeyValueStore = {
  getItemAsync(key: string): Promise<string | null>;
  setItemAsync(key: string, value: string): Promise<void>;
  deleteItemAsync(key: string): Promise<void>;
};

// SecureStore values should stay under 2048 bytes. Sessions are ASCII JSON and JWTs,
// except for user metadata, so values are URI-encoded to make length equal to bytes.
const CHUNK_SIZE = 1800;

type Header = { generation: number; chunks: number };

function parseHeader(raw: string | null): Header | null {
  const match = raw?.match(/^(\d+):(\d+)$/);
  return match ? { generation: Number(match[1]), chunks: Number(match[2]) } : null;
}

/**
 * Stores values larger than SecureStore's limit by splitting them. Chunks for the new
 * value are written beside the old ones and the header switches last, so an
 * interrupted write leaves the previous session intact.
 */
export function createChunkedStorage(store: KeyValueStore) {
  const chunkKey = (key: string, generation: number, index: number) =>
    `${key}.${generation}.${index}`;

  async function removeChunks(key: string, header: Header) {
    for (let i = 0; i < header.chunks; i++) {
      await store.deleteItemAsync(chunkKey(key, header.generation, i));
    }
  }

  return {
    async getItem(key: string): Promise<string | null> {
      const header = parseHeader(await store.getItemAsync(key));
      if (!header) return null;
      const parts: string[] = [];
      for (let i = 0; i < header.chunks; i++) {
        const part = await store.getItemAsync(chunkKey(key, header.generation, i));
        if (part === null) return null;
        parts.push(part);
      }
      return decodeURIComponent(parts.join(''));
    },

    async setItem(key: string, value: string): Promise<void> {
      const previous = parseHeader(await store.getItemAsync(key));
      const encoded = encodeURIComponent(value);
      const next: Header = {
        generation: previous ? (previous.generation + 1) % 1000 : 0,
        chunks: Math.ceil(encoded.length / CHUNK_SIZE),
      };
      for (let i = 0; i < next.chunks; i++) {
        const chunk = encoded.slice(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE);
        await store.setItemAsync(chunkKey(key, next.generation, i), chunk);
      }
      await store.setItemAsync(key, `${next.generation}:${next.chunks}`);
      if (previous) await removeChunks(key, previous);
    },

    async removeItem(key: string): Promise<void> {
      const header = parseHeader(await store.getItemAsync(key));
      await store.deleteItemAsync(key);
      if (header) await removeChunks(key, header);
    },
  };
}
