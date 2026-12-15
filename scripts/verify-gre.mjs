import { readFileSync, existsSync } from "node:fs";
import assert from "node:assert/strict";
const read = (path) => JSON.parse(readFileSync("public/atlas/" + path, "utf8"));
for (const [prefix, count] of [
  ["", 7298],
  ["gre/", 7728],
]) {
  const book = read(prefix + "index.json");
  const lookup = new Set(book.words.map((w) => w[0]));
  assert.equal(lookup.size, count);
  assert.equal(book.count, count);
  assert.equal(book.topics.length, 19);
  assert.equal(new Set(book.words.map((w) => w[5])).size, 19);
  const all = Array.from({ length: Math.ceil(count / book.chunk) }, (_, i) =>
    read(prefix + "entries/" + i + ".json"),
  ).flat();
  assert.equal(all.length, count);
  if (prefix) assert.deepEqual(all, read("gre.json"));
  let links = 0,
    morphs = 0,
    examples = 0;
  for (const [i, entry] of all.entries()) {
    const row = book.words[i];
    assert.equal(row[0], entry.id);
    assert.equal(row[1], entry.w);
    assert.equal(book.cefr[row[4]], entry.cefr);
    assert.equal(book.topics[row[5]][0], entry.topic);
    assert.ok(entry.senses.length && entry.senses[0].zh);
    assert.ok(entry.ex.length && entry.ex.every((p) => p.en && p.zh));
    examples += entry.ex.length;
    if (prefix) {
      assert.ok(entry.morph);
      assert.equal(
        entry.ex.filter((p) => p.context === "gre").length,
        1,
        entry.w,
      );
      assert.ok(entry.col.length > 0, entry.w);
      const phrases = new Set(entry.col.map((c) => c.split(/[|｜]/)[0].trim()));
      for (const [phrase, pair] of Object.entries(entry.phraseExamples ?? {})) {
        assert.ok(
          phrases.has(phrase) &&
            pair.zh &&
            pair.en.toLowerCase().includes(phrase.toLowerCase()),
          entry.w,
        );
      }
      for (const col of entry.col) {
        assert.ok(/[|｜]/.test(col) || entry.phraseExamples?.[col], entry.w);
      }
      for (const list of [entry.fam, entry.syn, entry.ant]) {
        assert.ok(
          list.every((s) => s.trim()),
          entry.w,
        );
      }
      assert.ok(!entry.syn.some((s) => entry.ant.includes(s)), entry.w);
    }
    if (entry.morph) {
      morphs++;
      const m = entry.morph;
      assert.ok(
        m.history && m.parts.length && m.parts.every((p) => p[0] && p[1]),
      );
      assert.ok(m.roots.every((r) => m.parts[r]));
      assert.equal(new Set(m.family).size, m.family.length);
      for (const id of m.family) {
        assert.ok(id !== entry.id && lookup.has(id), entry.w + " -> " + id);
        links++;
      }
    }
    for (const size of ["img", "thumb"])
      assert.ok(
        existsSync(
          "public/atlas/" + size + "/" + (row[8] || entry.id) + ".webp",
        ),
        entry.w,
      );
    for (const [bit, kind] of [
      [2, "uk"],
      [4, "us"],
      [8, "ex"],
      [16, "ex2"],
    ]) {
      if (entry.m & bit)
        assert.ok(
          existsSync("public/atlas/audio/" + kind + "/" + entry.id + ".mp3"),
          entry.w + " " + kind,
        );
    }
  }
  assert.equal(examples, book.examples);
  console.log({ book: book.id, count, morphs, links, examples });
}
