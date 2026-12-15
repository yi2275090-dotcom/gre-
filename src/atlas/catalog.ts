import type { Atlas, WordRef } from "./types";

export const bookName = (a: Atlas) =>
  a.id === "word-atlas-gre"
    ? "GRE"
    : a.id === "word-atlas-open"
      ? "雅思"
      : a.name;

/** A search index is a view over the two public books, never a study deck. */
export function createCatalog(primary: Atlas, secondary?: Atlas | null) {
  if (
    !secondary ||
    primary.kind !== "open" ||
    secondary.kind !== "open" ||
    secondary === primary
  ) {
    return { index: primary, secondary: null, owner: (_id: string) => primary };
  }
  const byWord = new Map<string, WordRef>();
  const byId = new Map<string, WordRef>();
  const owner = (id: string) => (primary.byId.has(id) ? primary : secondary);
  for (const book of [primary, secondary]) {
    for (const ref of book.words) {
      const key = ref.word.toLowerCase();
      const prev = byWord.get(key);
      if (prev) {
        const meanings = new Set([
          prev.zh,
          ...(prev.more || "").split("|"),
          ref.zh,
          ...(ref.more || "").split("|"),
        ]);
        meanings.delete(prev.zh);
        meanings.delete("");
        prev.more = [...meanings].join("|");
        prev.source = "GRE / 雅思";
        continue;
      }
      // Neither the source rows nor their study order may be changed by a query.
      const row = { ...ref, source: bookName(book) };
      byWord.set(key, row);
      byId.set(row.id, row);
    }
  }
  const words = [...byWord.values()];
  const index: Atlas = {
    ...primary,
    words,
    count: words.length,
    byId,
    byWord,
    entry: (id) => owner(id).entry(id),
    peek: (id) => owner(id).peek(id),
    img: (ref, size) => owner(ref.id).img(ref, size),
    audio: (ref, kind) => owner(ref.id).audio(ref, kind),
  };
  return { index, secondary, owner };
}
