// Produce the static version without uploading a second copy of upstream media.
import { build } from "vite";
import { cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve, join } from "node:path";
const outDir = resolve(process.argv[2] || "dist-hosted");
const rev = "030b7e2c96b09bab135fb673023156270148fbba";
process.env.VITE_ATLAS_MEDIA_URL =
  "https://cdn.jsdelivr.net/gh/designfuchen/word-atlas@" +
  rev +
  "/public/atlas";
process.env.VITE_ATLAS_BASE_URL = "/atlas";
await build({ publicDir: false, build: { outDir, emptyOutDir: false } });
for (const file of [
  "brand",
  "sfx",
  "favicon.svg",
  "icon-192.png",
  "icon-512.png",
  "manifest.webmanifest",
  "sw.js",
  "atlas/index.json",
  "atlas/entries",
  "atlas/gre",
  "atlas/gre.json",
]) {
  cpSync(join("public", file), join(outDir, file), { recursive: true });
}
mkdirSync(join(outDir, "licenses"), { recursive: true });
for (const file of ["LICENSE", "CONTENT_LICENSE.md", "GRE版说明.md"]) {
  cpSync(file, join(outDir, "licenses", file));
}
for (const name of [
  "react",
  "react-dom",
  "scheduler",
  "lucide-react",
  "ts-fsrs",
  "@fontsource-variable/fraunces",
]) {
  cpSync(
    "node_modules/" + name + "/LICENSE",
    join(outDir, "licenses", name.split("/").pop() + ".txt"),
  );
}
const index = join(outDir, "index.html");
writeFileSync(
  index,
  readFileSync(index, "utf8").replaceAll(
    "https://0xlei.tech/words/brand/og-card.jpg",
    "/brand/og-card.jpg",
  ),
);
