# extruded

Controls that look like you could press them: a soft, physical UI material for Tailwind v4, with
a thin React layer on top. Dark ink by default, warm clay for light.

**[Live demo](https://onkr0d.github.io/extruded/)**

<picture>
  <source media="(prefers-color-scheme: light)" srcset="docs/metronome-light.webp">
  <img src="docs/metronome-dark.webp" width="512" alt="A metronome built from extruded: a glowing tempo readout, beat lights in a recessed tray, a slider, a segmented control, a stepper, a switch, a select and a Start key.">
</picture>

## Install

```bash
bun add github:onkr0d/extruded#v0.3.0
```

Use `npm install` or `pnpm add` with the same address if you prefer. It needs Tailwind CSS 4, and
React 18 or 19 for the components.

```css
@import "tailwindcss";
@import "extruded/styles.css";
```

That is all a site without React needs. With it:

```tsx
import { Key, Panel, ThemeKey, useTheme } from "extruded/react";

function App() {
  const [theme, toggle] = useTheme();
  return (
    <Panel>
      <Key tone="accent">Save</Key>
      <ThemeKey theme={theme} onToggle={toggle} />
    </Panel>
  );
}
```

## Setup

**Font.** The CSS asks for Manrope but doesn't load it. Use `@fontsource-variable/manrope` or
Google Fonts.

**Theme.** `data-theme="light"` on `<html>` selects the light palette. Put this in `<head>`
before the app loads, or light-mode users see a dark flash. If you pass `useTheme` a storage
key, use the same one here.

```html
<script>
  (function () {
    var t;
    try { t = localStorage.getItem("theme"); } catch (e) {}
    if (t !== "light" && t !== "dark")
      t = matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", t);
  })();
</script>
```

## Components

<picture>
  <source media="(prefers-color-scheme: light)" srcset="docs/components-light.webp">
  <img src="docs/components-dark.webp" alt="Every component with its code: Key in six tones, KeyLink, Select, Listbox, Switch, Slider, Segmented, Stepper, Stat, Pill, Keycap and useMenu.">
</picture>

| | |
|---|---|
| `Panel` `Well` | a raised card, and a recessed tray (`deep` for a deeper one) |
| `Key` `KeyLink` | a button and a link; `tone` tints them, `size` makes a square, `on` holds a `Key` down |
| `Select` `Switch` `Slider` | native form controls |
| `Segmented` | pick one of a few options |
| `Listbox` | a select whose open list matches too |
| `Stepper` | − and + around a number you can also type |
| `Stat` `Pill` `Keycap` | a big readout, a tag, a shortcut hint |
| `ThemeKey` `useTheme` | the light and dark toggle |
| `useMenu` | focus, Escape and click-away for a popover you draw yourself |

### Form controls and links

`KeyLink`, `Select`, `Switch` and `Slider` are a native `<a>`, `<select>`, checkbox and range
input, so they take the usual props and events and work in forms. Each control needs a label: wrap
it in `<label>` or pass `aria-label`.

```tsx
<KeyLink href="/guide" tone="accent">Read the guide</KeyLink>

<Select aria-label="Sort" value={sort} onChange={(e) => setSort(e.target.value)}>
  <option value="new">Newest first</option>
</Select>

<label><Switch checked={loop} onChange={(e) => setLoop(e.target.checked)} /> Loop</label>

<Slider aria-label="Seek" max={duration} step="any" value={time}
        aria-valuetext={formatTime(time)} onChange={(e) => seek(e.target.valueAsNumber)} />
```

- `Select` puts `className` on its wrapper, so use it for width and position.
- `Select` doesn't shrink in a flex row. If its options are long and it shares the row, pass
  `className="min-w-0 shrink"`.
- `Slider` accepts `NaN` for `max` and `value`, so a video's duration can go straight in.
- For a router's own link component, or outside React, use the class:
  `<Link className="ex-key" data-tone="accent">`.

### Select or Listbox

<picture>
  <source media="(prefers-color-scheme: light)" srcset="docs/listbox-light.webp">
  <img src="docs/listbox-dark.webp" width="544" alt="An open Listbox: the key is pressed in, and its options sit in a recessed tray with the chosen one raised.">
</picture>

Both look the same closed. `Select` opens the system's own list. `Listbox` draws its list in the
material, and takes `options`, `value` and `onChange` like `Segmented`.

```tsx
<Listbox label="Sort" value={sort} onChange={setSort} options={[
  "Newest first",
  { value: "custom", label: "Custom order", disabled: true },
]} />
```

`Listbox` handles the keyboard, type-to-jump and staying on screen, and `name` submits its value
with a form. It has no `required`, and resetting a form doesn't reset it.

## The material

<picture>
  <source media="(prefers-color-scheme: light)" srcset="docs/surfaces-light.webp">
  <img src="docs/surfaces-dark.webp" alt="Five tiles showing the raised, key, pressed, well and well-deep surfaces.">
</picture>

| Utility | Use |
|---|---|
| `raised` | a panel or card standing off the page |
| `key` | a smaller raised control |
| `key-accent` `key-approve` `key-reject` `key-warn` | a tinted key, used instead of `key` |
| `pressed` | a key that is on |
| `well` `well-deep` | a recessed container |
| `num` `glow-accent` `glow-approve` | numerals, and the lit effect |

Use one surface per element. Tailwind utilities beside it win: `shadow-*` replaces the bevel,
and `bg-none bg-accent` swaps the gradient for a flat colour. `bg-accent` alone stays hidden
behind the gradient.

Components keep their styles in Tailwind's `components` layer, so utilities in `className`
override them without `!`. To change the palette, redeclare tokens in your own `@theme` (and
under `:root[data-theme="light"]`) after the import.

`neutral-700` is decorative. Every other text colour clears WCAG AA on every surface, which
`bun run contrast` checks.

In Windows high contrast mode shadows and gradients disappear, so every surface gets a border
and anything that is on uses the system highlight colour. Surfaces built from the utilities get
this too. Anything you draw with your own shadow or background needs its own `forced-colors`
border.

## Development

`bun install`, then `bun dev` runs the demo. `bun run site` builds it for GitHub Pages, which CI
deploys from `main`.

`bun run check` type-checks, audits contrast, tests and rebuilds `dist/`. Commit `dist/`, bump
the version, and tag it. Installs from GitHub get no build step, so a stale `dist/` ships as is.

## License

[MIT](LICENSE). The demo uses [Manrope](https://github.com/sharanda/manrope), under the SIL Open
Font License.
