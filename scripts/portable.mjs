// Put the standalone page inside a source archive, beside a checkout, or in a shared ZIP.
import { build } from "vite";
import react from "@vitejs/plugin-react";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename } from "node:path";
const share = process.argv[2] === "--share";
const inRepo = process.argv[2] === "--in-repo";
const base = share
  ? "./assets/"
  : inRepo
    ? "./public/"
    : "./" + basename(process.cwd()) + "/public/";
// A local package must never inherit its builder's remote media configuration.
process.env.VITE_ATLAS_BASE_URL = "";
process.env.VITE_ATLAS_MEDIA_URL = "";
const result = await build({
  configFile: false,
  publicDir: false,
  base: "./",
  plugins: [
    {
      name: "portable-public-path",
      enforce: "pre",
      transform(code, id) {
        if (id.includes("/src/") && code.includes("import.meta.env.BASE_URL"))
          return code.replaceAll(
            "import.meta.env.BASE_URL",
            JSON.stringify(base),
          );
      },
    },
    react(),
  ],
  build: {
    write: false,
    assetsInlineLimit: 2e6,
    cssCodeSplit: false,
    rollupOptions: {
      input: "src/main.tsx",
      output: { format: "iife", inlineDynamicImports: true },
    },
  },
});
const out = (Array.isArray(result) ? result[0] : result).output;
const js = out.find((x) => x.type === "chunk").code;
const css = out.find((x) => x.fileName.endsWith(".css")).source;
const files = {};
for (const file of readdirSync("public/sfx")) {
  if (file.endsWith(".mp3"))
    files["sfx/" + file] =
      "data:audio/mpeg;base64," +
      readFileSync("public/sfx/" + file).toString("base64");
}
function read(p) {
  return JSON.parse(readFileSync("public/atlas/" + p, "utf8"));
}
for (const d of ["", "gre/"]) {
  const index = read(d + "index.json");
  files[d + "index.json"] = index;
  for (let i = 0; i < Math.ceil(index.count / index.chunk); i++) {
    const path = d + "entries/" + i + ".json";
    files[path] = read(path);
  }
}
const scriptSafe = (str) => str.replace(/<\/script/gi, "<\\/script");
const html = `<!DOCTYPE html>
<html lang="zh-CN" data-theme="dark"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#0D1120"><title>词光 · GRE 与雅思词根星图</title>
<link rel="icon" href="${base}favicon.svg"><style>${css}</style>
</head><body><div id="root"></div>
${share ? '<script src="./assets/catalog.js"></script><script>if(!window.atlasMedia) document.body.insertAdjacentHTML("afterbegin",\'<p style="padding:1em;background:#fff1c9;color:#3c3116">未找到插画和录音。请完整解压压缩包，并确保 index.html 与 assets 文件夹在同一目录。</p>\')</script>' : ""}
<script>window.atlasFiles=${JSON.stringify(files).replaceAll("<", "\\u003c")}</script>
<script>${scriptSafe(js)}</script></body></html>`;
const target = share
  ? process.argv[3]
  : inRepo
    ? "词光GRE.html"
    : "../词光GRE.html";
writeFileSync(target, html);
