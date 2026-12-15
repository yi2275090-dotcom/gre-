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
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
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
  assert.match(page.url(), /view=galaxy/);
  console.log("Opened galaxy from Today", width, dataset);
  const box = await canvas.boundingBox();
  const x = Math.round(box.x + box.width * 0.5),
    y = Math.round(box.y + box.height * 0.49);
  const tap = () => page.touchscreen.tap(x, y);
  await tap();
  await page.waitForTimeout(600);
  console.log(
    "Single tap",
    page.url().split("#")[1],
    "tip",
    await page.locator(".galaxy-tip").count(),
  );
  assert.match(page.url(), /[?&]w=/, "One tap should select a word");
  await card.waitFor();
  console.log("Opened word", await card.innerText());
  const close = () =>
    page.getByRole("button", { name: "关闭", exact: true }).first().tap();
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
  await tap();
  await card.waitFor();
  await close();
  await card.waitFor({ state: "hidden" });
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
