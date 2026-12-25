# Changelog

## 0.3.0

- New: `Listbox`, a select whose open list is drawn in the material. `Select` is still native.

## 0.2.1

- `Select` no longer shrinks below its text in a crowded flex row. Options too long for the
  container end in an ellipsis instead of being cut off.

## 0.2.0

- New: `KeyLink`, `Select`, `Switch` and `Slider`. Each is a native element underneath and takes
  that element's props.

## 0.1.2

- The slider thumb has a lit centre. Its position was close to invisible, worst in dark mode.
- `bg-*` and `shadow-*` now win over `raised`, `key`, `well` and `pressed` on the same element,
  as the README said they did. Use `bg-none bg-accent` for a flat colour.
- `Segmented` takes `size`, the minimum height of each option, for touch layouts.

## 0.1.1

- Fixed Windows high contrast mode (`forced-colors`), where panels, wells, keys and the slider
  lost their edges and toggles didn't show which option was on, and popovers were see-through. Nothing changes in normal mode.

## 0.1.0

- First version: the material as Tailwind v4 CSS, and the React components.
