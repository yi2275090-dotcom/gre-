import assert from "node:assert/strict";
import { chromium } from "playwright";
const url = process.argv[2] || "http://127.0.0.1:5188/";
const b = await chromium.launch({
  channel: "chrome",
  headless: true,
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await b.newPage({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
    offline: url.startsWith("file:"),
  });
  page.setDefaultTimeout(16000);
  const errors = [];
  page.on("pageerror", (err) => errors.push(err.message));
  await page.addInitScript(() =>
    localStorage.setItem(
      "word-atlas:settings",
      JSON.stringify({
        dataset: "gre",
        splash: false,
        onboarded: true,
        autoplay: false,
        sfx: false,
      }),
    ),
  );
  await page.goto(url + "#/atlas?view=grid", { waitUntil: "domcontentloaded" });
  const l = (s) => page.locator(s).first();
  const btn = (name) => page.getByRole("button", { name, exact: true }).first();
  const checkCard = async (w, book) => {
    await page
      .locator(".entry .headword")
      .getByText(w, { exact: true })
      .or(
        page
          .locator(".entry .headword")
          .filter({ hasText: new RegExp("^" + w + "$") }),
      )
      .first()
      .waitFor();
    assert.equal(await l(".entry-book").textContent(), book);
    assert.equal(
      await l(".entry .ex-tag").textContent(),
      book === "GRE" ? "GRE 语境" : "日常",
    );
    console.log("opened", w, book);
  };
  const close = async () => {
    await btn("关闭").tap();
    await l(".entry").waitFor({ state: "hidden" });
  };
  const search = async (q) => l(".search input").fill(q);
  const tile = (word) =>
    page
      .locator(".tile")
      .filter({
        has: page
          .locator(".tile-word")
          .filter({ hasText: new RegExp("^" + word + "$") }),
      });
  await search("library");
  await tile("library").waitFor();
  assert.match(await tile("library").innerText(), /雅思/);
  await tile("library").tap();
  await checkCard("library", "雅思");
  await btn("收藏").tap();
  await close();
  assert.equal(await btn("GRE").getAttribute("aria-pressed"), "true");
  await search("图书馆");
  await tile("library").waitFor();
  await search("pertinent");
  await tile("pertinent").waitFor();
  assert.equal(await tile("pertinent").count(), 1);
  assert.match(await tile("pertinent").innerText(), /GRE \/ 雅思/);
  await tile("pertinent").tap();
  await checkCard("pertinent", "GRE");
  await close();
  await btn("雅思").tap();
  await page.getByText("图鉴 · 7,298 词").first().waitFor();
  await search("library");
  await tile("library").tap();
  await checkCard("library", "雅思");
  await btn("取消收藏").waitFor();
  await close();
  await btn("搜索单词").tap();
  const input = l(".palette-input input");
  await input.fill("benevolent");
  await l(".palette-list [role=option]")
    .getByText("benevolent", { exact: true })
    .tap();
  await checkCard("benevolent", "GRE");
  await btn("收藏").tap();
  await close();
  assert.equal(await btn("雅思").getAttribute("aria-pressed"), "true");
  await btn("星图视图").tap();
  await search("benevolent");
  await page
    .locator(".galaxy-match.is-focused .galaxy-match-word")
    .getByText("benevolent", { exact: true })
    .or(
      page
        .locator(".galaxy-match.is-focused .galaxy-match-word")
        .filter({ hasText: "benevolent" }),
    )
    .first()
    .waitFor();
  await page.locator('.galaxy-full canvas[aria-label*="7728"]').waitFor();
  await l(".galaxy-match.is-focused .galaxy-match-pick").tap();
  await checkCard("benevolent", "GRE");
  await btn("取消收藏").waitFor();
  await btn("查看 malevolent 的释义和例句").tap();
  await l(".relative-dialog .root-flight").tap();
  await page
    .locator(".galaxy-match.is-focused .galaxy-match-word")
    .filter({ hasText: "malevolent" })
    .waitFor();
  const bookmarks = await page.evaluate(() =>
    ["word-atlas-gre", "word-atlas-open"].map(
      (k) => JSON.parse(localStorage.getItem("word-atlas:v2:" + k)).bookmarks,
    ),
  );
  assert.deepEqual(bookmarks, [["benevolent"], ["library"]]);
  assert.deepEqual(errors, []);
  console.log("PASS merged search and saved progress");
} finally {
  await b.close();
}
