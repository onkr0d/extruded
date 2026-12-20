// Builds the demo into site/ for GitHub Pages.   bun run site
import { copyFileSync, rmSync } from "node:fs";
import tailwind from "bun-plugin-tailwind";

rmSync("site", { recursive: true, force: true });
const result = await Bun.build({
  entrypoints: ["demo/index.html"],
  outdir: "site",
  minify: true,
  plugins: [tailwind],
  publicPath: "./",   // Pages serves from /extruded/, so nothing can be root-relative
  define: { "process.env.NODE_ENV": '"production"' },
});
for (const f of result.outputs) console.log(f.path.split("/site/")[1], `${(f.size / 1024).toFixed(0)} KB`);

// The page serves Manrope itself, and the font's licence has to travel with it.
copyFileSync("node_modules/@fontsource-variable/manrope/LICENSE", "site/MANROPE-LICENSE.txt");
