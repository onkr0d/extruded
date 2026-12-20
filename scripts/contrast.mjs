// WCAG contrast audit of the tokens in styles.css, both themes.   bun run contrast
//
// Colours and surfaces are read from the stylesheet, so this can't drift from the palette.
// Each text tier is checked against every surface stop it can land on and reports the worst:
// checking the average would let a tier pass mid-gradient and fail at one end.
import { readFileSync } from "node:fs";

const AA = 4.5;
const css = readFileSync(new URL("../styles.css", import.meta.url), "utf8");

function block(selector) {
  const at = css.indexOf(selector + " {");
  if (at === -1) throw new Error(`selector not found: ${selector}`);
  const body = css.slice(at, css.indexOf("}", at)).replace(/\/\*[\s\S]*?\*\//g, "");
  return Object.fromEntries([...body.matchAll(/--([\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2]]));
}

const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [lo, hi] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (hi + 0.05) / (lo + 0.05);
};

const SURFACES = ["color-ink", "color-panel", "color-well", "color-neutral-800", "surface-raised", "surface-key"];
const TEXT = ["neutral-100", "neutral-300", "neutral-400", "neutral-500", "neutral-600",
  "accent", "approve", "reject", "warn"];

const dark = { ...block("@theme static"), ...block("  :root") };
const light = { ...dark, ...block(':root[data-theme="light"]') };

let failures = 0;
for (const [name, t] of Object.entries({ dark, light })) {
  console.log(`\n${name}`);
  for (const tier of TEXT) {
    const fg = t[`color-${tier}`];
    const worst = SURFACES
      .flatMap((s) => t[s].match(/#[0-9a-f]{6}/gi).map((bg) => ({ s, bg, r: ratio(fg, bg) })))
      .reduce((a, b) => (b.r < a.r ? b : a));
    const ok = worst.r >= AA;
    if (!ok) failures++;
    console.log(`  ${ok ? "pass" : "FAIL"}  ${worst.r.toFixed(2)}:1  ${tier.padEnd(12)} ${fg} on ${worst.s} ${worst.bg}`);
  }
}
console.log(failures ? `\n${failures} below ${AA}:1` : `\nAll text clears ${AA}:1.`);
process.exit(failures ? 1 : 0);
