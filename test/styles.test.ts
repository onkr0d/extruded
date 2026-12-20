import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { compile } from "tailwindcss";

const read = (path: string) => readFileSync(path, "utf8");

async function build(candidates: string[]) {
  const { build } = await compile('@import "tailwindcss"; @import "extruded";', {
    loadStylesheet: async (id) => {
      const path = id === "extruded"
        ? fileURLToPath(new URL("../styles.css", import.meta.url))
        : require.resolve("tailwindcss/index.css");
      return { path, base: dirname(path), content: read(path) };
    },
  });
  return build(candidates);
}

test("Tailwind utilities land after the material, so they win on the same element", async () => {
  const surfaces = ["raised", "key", "key-accent", "pressed", "well", "well-deep"];
  const overrides = ["bg-none", "bg-accent", "shadow-lg"];
  const css = await build([...surfaces, ...overrides]);
  const at = (name: string) => {
    const i = css.indexOf(`  .${name} {`);
    expect(i).toBeGreaterThan(-1);
    return i;
  };
  const lastSurface = Math.max(...surfaces.map(at));
  for (const name of overrides) expect(at(name)).toBeGreaterThan(lastSurface);
});
