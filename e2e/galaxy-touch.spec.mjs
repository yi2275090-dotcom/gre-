// Run with node e2e/galaxy-touch.spec.mjs [base-url] [width] [dataset].
import assert from "node:assert/strict";
import { chromium } from "playwright";

const url = process.argv[2] || "http://127.0.0.1:5188/";
const width = Number(process.argv[3] || 390);
const dataset = process.argv[4] || "gre";
const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL || "chrome",
  headless: true,
  args: [
    "--enable-unsafe-swiftshader",
    ...(process.env.NO_GL ? ["--disable-webgl"] : []),
  ],
});
try {
  const page = await browser.newPage({
    viewport: { width, height: width <= 360 ? 740 : 844 },
    deviceScaleFactor: 2,
    isMobile: !process.env.MOUSE,
    hasTouch: true,
    reducedMotion: process.env.MOTION ? "no-preference" : "reduce",
    offline: url.startsWith("file:"),
  });
  const errors = [];
  page.on("pageerror", (err) => errors.push(err.message));
  await page.addInitScript((book) => {
    localStorage.setItem(
      "word-atlas:settings",
      JSON.stringify({
        dataset: book,
        onboarded: true,
        splash: false,
        sfx: false,
        autoplay: false,
      }),
    );
  }, dataset);
  const canvas = page.locator(".galaxy-full canvas");
  const card = page.locator(".entry .headword").first();
  const ready = () =>
    page.waitForFunction(() => {
      const cv = document.querySelector(".galaxy-full canvas");
      return (
        cv &&
        cv.width > 300 &&
        document.querySelector(".galaxy-labels span")?.style.transform
      );
    });
  await page.goto(url + "#/", { waitUntil: "domcontentloaded" });
  await page.locator(".galaxy-panel .btn").tap();
  await ready();
  await page.waitForFunction(() => {
    const cv = document.querySelector(".galaxy-full canvas");
    const r = cv.getBoundingClientRect();
    return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) === cv;
  });
  await canvas.waitFor();
  await page.waitForTimeout(300);
  assert.match(page.url(), /view=galaxy/);
  console.log("Opened galaxy from Today", width, dataset);
  const box = await canvas.boundingBox();
  // Choose the star-rich band, not the diffuse glow in the center.
  const x = Math.round(box.x + box.width * 0.5 + box.height * 0.08),
    y = Math.round(box.y + box.height * (width > 760 ? 0.13 : 0.23));
  const point = (x, y) => process.env.MOUSE ? page.mouse.click(x, y) : page.touchscreen.tap(x, y);
  const tap = () => point(x, y);
  const tip = page.locator(".galaxy-tip");
  const marker = page.locator(".galaxy-pin");
  const preview = async () => {
    await tip.waitFor();
    await page.waitForTimeout(500);
    assert.doesNotMatch(page.url(), /[?&]w=/, "A preview must not open a card");
    assert.equal(await card.count(), 0);
    const word = await tip.locator("b").innerText();
    assert.equal(await tip.innerText(), word);
    const rect = await tip.boundingBox();
    const star = await marker.boundingBox();
    assert.ok(rect.x >= box.x && rect.x + rect.width <= box.x + box.width + 1);
    assert.ok(rect.y >= box.y && rect.y + rect.height <= box.y + box.height + 1);
    const sx = star.x + star.width / 2, sy = star.y + star.height / 2;
    assert.ok(Math.min(Math.abs(sy - rect.y), Math.abs(sy - rect.y - rect.height)) < 24);
    assert.ok(sx >= rect.x - 24 && sx <= rect.x + rect.width + 24);
    console.log("Preview", word);
    return word;
  };
  await tap();
  const first = await preview();
  if (process.env.PIN_SCREEN) await page.screenshot({ path: process.env.PIN_SCREEN });
  await point(x - box.height * 0.2, y + 8);
  assert.notEqual(await preview(), first, "Selecting a different star must replace the word");
  await point(box.x + 22, box.y + 14);
  await tip.waitFor({ state: "hidden" });
  assert.equal(await marker.count(), 0);
  assert.doesNotMatch(page.url(), /[?&]w=/);
  console.log("Blank tap dismissed word");
  await tap();
  const selected = await preview();
  if (process.env.MOUSE) await tip.click();
  else await tip.tap();
  await card.waitFor();
  assert.equal(await card.innerText(), selected);
  console.log("Opened from word", selected);
  const close = () =>
    page.getByRole("button", { name: "关闭", exact: true }).first().tap();
  await close();
  await card.waitFor({ state: "hidden" });
  await page.getByRole("button", { name: "回到全景", exact: true }).tap();
  await page.waitForTimeout(1800);
  await tap();
  const repeated = await preview();
  await tap();
  await card.waitFor();
  assert.equal(await card.innerText(), repeated);
  console.log("Opened from same star", repeated);
  await close();
  await card.waitFor({ state: "hidden" });
  const client = await page.context().newCDPSession(page);
  const touch = (type, ...points) =>
    client.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: points.map(([x, y], id) => ({ x, y, id })),
    });
  await touch("touchStart", [x, y]);
  await touch("touchMove", [x + 45, y + 25]);
  await touch("touchEnd");
  await touch("touchStart", [x - 22, y]);
  await touch("touchStart", [x - 22, y], [x + 22, y]);
  await touch("touchMove", [x - 56, y], [x + 56, y]);
  await touch("touchEnd");
  await touch("touchStart", [x, y]);
  await touch("touchCancel");
  await page.waitForTimeout(550);
  assert.doesNotMatch(
    page.url(),
    /[?&]w=/,
    "Drag, pinch or cancel must not open a card",
  );
  assert.equal(await tip.count(), 0);
  await page.getByRole("button", { name: "回到全景", exact: true }).tap();
  await page.getByRole("button", { name: "星图视图", exact: true }).tap();
  await page.locator(".search input").first().fill("pertinent");
  await page
    .locator(".galaxy-match.is-focused .galaxy-match-pick")
    .first()
    .tap();
  await card.waitFor();
  assert.equal(await card.textContent(), "pertinent");
  assert.deepEqual(errors, []);
  console.log("PASS", width, dataset);
} finally {
  await browser.close();
}
