// Minifica o CSS e o JS da vitrine para entrarem inline no HTML (src/vitrine/*.min.txt).
import { transform } from "esbuild";
import { readFile, writeFile } from "node:fs/promises";

const dir = new URL("../src/vitrine/", import.meta.url);
const css = await transform(await readFile(new URL("vitrine.css", dir), "utf8"), { loader: "css", minify: true, target: ["chrome111", "safari16.4"] });
const js = await transform(await readFile(new URL("client.js", dir), "utf8"), { loader: "js", minify: true, format: "esm", target: ["chrome111", "safari16.4"] });
await writeFile(new URL("vitrine.min.txt", dir), css.code);
await writeFile(new URL("client.min.txt", dir), js.code);
console.log(`vitrine: css ${css.code.length} B, js ${js.code.length} B`);
