import assert from "node:assert/strict";
import test from "node:test";
import { displayExamples } from "./examples";

test("GRE reading appears first and keeps each audio slot intact", () => {
  const daily = { en: "First", zh: "第一" };
  const recorded = { en: "Second", zh: "第二" };
  const gre = { en: "Third", zh: "第三", context: "gre" as const };
  const data = [daily, recorded, gre];
  assert.deepEqual(
    displayExamples(data).map((x) => x.index),
    [2, 0, 1],
  );
  assert.deepEqual(data, [daily, recorded, gre]);
  assert.deepEqual(
    displayExamples([daily, gre]).map((x) => x.index),
    [1, 0],
  );
});

test("IELTS and private examples retain the original order", () => {
  const data = [
    { en: "One", zh: "一" },
    { en: "Two", zh: "二" },
  ];
  assert.deepEqual(
    displayExamples(data).map((x) => x.example),
    data,
  );
  assert.deepEqual(displayExamples([]), []);
});
