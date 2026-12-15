/**
 * file:// blocks fetch() and cross-origin image export. The offline ZIP stores
 * small groups of unmodified media as local classic scripts, loaded on demand.
 * Each script writes to its own element so simultaneous loads cannot collide.
 */
type Batch = Record<string, string>;
declare global {
  interface Window {
    atlasMedia?: Record<string, number>;
  }
}

const batches = new Map<number, Promise<Batch>>();
const MAX_BATCHES = 36;
function readBatch(id: number): Promise<Batch> {
  const cached = batches.get(id);
  if (cached) {
    batches.delete(id);
    batches.set(id, cached);
    return cached;
  }
  const promise = new Promise<Batch>((resolve) => {
    const tag = document.createElement("script") as HTMLScriptElement & {
      atlasBatch?: Batch;
    };
    tag.async = true;
    tag.src = "./assets/media/" + id + ".js";
    const finish = () => {
      tag.remove();
      if (!tag.atlasBatch) batches.delete(id);
      resolve(tag.atlasBatch ?? {});
    };
    tag.onerror = finish;
    tag.onload = finish;
    document.head.append(tag);
  });
  batches.set(id, promise);
  if (batches.size > MAX_BATCHES) batches.delete(batches.keys().next().value!);
  return promise;
}

export function isPacked(src?: string | null): src is string {
  return (
    !!src &&
    typeof window !== "undefined" &&
    window.atlasMedia?.[src] !== undefined
  );
}

export async function resolveMedia(src: string) {
  if (!isPacked(src)) return src;
  const batch = await readBatch(window.atlasMedia![src]);
  return batch[src] ?? "";
}
