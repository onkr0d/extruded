import { useState } from "react";
import type { ReactNode } from "react";
import { createRoot } from "react-dom/client";
import {
  cx, Key, Keycap, KeyLink, Listbox, Panel, Pill, Segmented, Select, Slider, Stat, Stepper, Switch,
  ThemeKey, useMenu, useTheme, Well,
} from "../src/index";
import type { Tone } from "../src/index";
import { Metronome } from "./metronome";

const REPO = "https://github.com/onkr0d/extruded";
const TONES: Tone[] = ["default", "muted", "accent", "approve", "reject", "warn"];
const SORTS = [
  "Newest first", "Oldest first", "Name, A to Z", "Most played",
  { value: "Custom order", label: "Custom order", disabled: true },
];
const KEYS = ["C", "C♯", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"]
  .flatMap((k) => [`${k} major`, `${k} minor`]);
const SURFACES = [
  ["raised", "A panel standing off the page"],
  ["key", "A smaller raised control"],
  ["pressed", "A key that is on"],
  ["well", "A recessed tray"],
  ["well-deep", "A deeper one"],
] as const;
// Written out so Tailwind finds the class names.
const SURFACE_CLASS = {
  raised: "raised", key: "key", pressed: "pressed", well: "well", "well-deep": "well-deep",
};

function Example({ name, code, className, children }: {
  name: string; code: string; className?: string; children: ReactNode;
}) {
  return (
    <Panel className={cx("flex min-w-0 flex-col gap-5 p-5", className)}>
      <h3 className="text-sm font-bold text-neutral-100">{name}</h3>
      <div className="flex flex-1 flex-wrap content-center items-center gap-4">{children}</div>
      <Well tabIndex={0} role="group" aria-label={`${name} code`}
            className="overflow-x-auto px-4 py-3">
        <pre className="font-mono text-xs leading-relaxed text-neutral-400">{code}</pre>
      </Well>
    </Panel>
  );
}

function Menu() {
  const menu = useMenu();
  const [density, setDensity] = useState("Cozy");
  return (
    <div ref={menu.wrapRef} className="relative">
      <Key {...menu.triggerProps} aria-haspopup="dialog" tone={menu.open ? "accent" : "default"}>
        View {menu.open ? "▴" : "▾"}
      </Key>
      {menu.open && (
        <div {...menu.panelProps()} role="dialog" aria-label="View"
             className="raised absolute left-0 top-[calc(100%+8px)] z-50 flex w-60 flex-col gap-3 rounded-2xl p-4 outline-none">
          <span className="text-xs text-neutral-400">Density</span>
          <Segmented label="Density" options={["Cozy", "Compact"]} value={density} onChange={setDensity}
                     itemClassName="flex-1" />
          <Key onClick={menu.close}>Done</Key>
        </div>
      )}
    </div>
  );
}

function Components() {
  const [bold, setBold] = useState(true);
  const [size, setSize] = useState("Medium");
  const [sort, setSort] = useState("Newest first");
  const [key, setKey] = useState("A minor");
  const [guests, setGuests] = useState(2);
  const [light, setLight] = useState(60);

  return (
    <div id="components" className="grid gap-5 md:grid-cols-2">
      <Example name="Key" className="md:col-span-2"
               code={`<Key tone="accent">Save</Key>\n<Key on={bold} onClick={toggle}>Bold</Key>\n<Key size={40} aria-label="Next">→</Key>`}>
        {TONES.map((t) => <Key key={t} tone={t} className="capitalize">{t}</Key>)}
        <Key on={bold} onClick={() => setBold(!bold)}>Bold</Key>
        <Key disabled>Disabled</Key>
        <Key size={40} aria-label="Next">→</Key>
      </Example>

      <Example name="KeyLink" code={`<KeyLink href="/guide" tone="accent">\n  Read the guide\n</KeyLink>`}>
        <KeyLink href="#components" tone="accent">Read the guide</KeyLink>
        <KeyLink href="#components">Examples</KeyLink>
        <KeyLink href="#top" size={40} aria-label="Back to top">↑</KeyLink>
      </Example>

      <Example name="Select" code={`<Select aria-label="Sort">\n  <option>Newest first</option>\n</Select>`}>
        <Select aria-label="Sort"><option>Newest first</option><option>Oldest first</option></Select>
        <Select aria-label="Locked" disabled><option>Disabled</option></Select>
      </Example>

      <Example name="Listbox" className="md:col-span-2"
               code={`<Listbox label="Sort" options={["Newest first", "Oldest first"]}\n         value={sort} onChange={setSort} />`}>
        <Listbox label="Sort" options={SORTS} value={sort} onChange={setSort} />
        <Listbox label="Key" options={KEYS} value={key} onChange={setKey} />
        <Listbox label="Locked" options={["Disabled"]} value="Disabled" onChange={() => {}} disabled />
      </Example>

      <Example name="Switch" code={`<label>\n  <Switch defaultChecked /> Wi-Fi\n</label>`}>
        <label className="flex items-center gap-3 text-sm text-neutral-300"><Switch defaultChecked /> Wi-Fi</label>
        <label className="flex items-center gap-3 text-sm text-neutral-300"><Switch /> Bluetooth</label>
      </Example>

      <Example name="Slider" code={`<Slider aria-label="Brightness"\n        value={light} onChange={…} />`}>
        <Slider aria-label="Brightness" value={light} onChange={(e) => setLight(e.target.valueAsNumber)} />
      </Example>

      <Example name="Segmented" code={`<Segmented options={["Small", "Medium", "Large"]}\n           value={size} onChange={setSize} />`}>
        <Segmented label="Size" options={["Small", "Medium", "Large"]} value={size} onChange={setSize} />
      </Example>

      <Example name="Stepper" code={`<Stepper label="Guests" min={1} max={8}\n         value={guests} onChange={setGuests} />`}>
        <Stepper label="Guests" value={guests} onChange={setGuests} min={1} max={8} />
      </Example>

      <Example name="Stat" code={`<Stat label="Passed" value="42" tone="approve" />`}>
        <div className="grid w-full grid-cols-3 gap-3">
          <Stat label="Light" value={light} />
          <Stat label="Passed" value="42" tone="approve" />
          <Stat label="Failed" value="7" tone="reject" />
        </div>
      </Example>

      <Example name="Pill, Keycap" code={`<Pill value="24">Open</Pill>\n<Keycap>Esc</Keycap>`}>
        <Pill>Draft</Pill>
        <Pill value="24">Open</Pill>
        <span className="flex items-center gap-2 text-sm text-neutral-400"><Keycap>⌘</Keycap><Keycap>K</Keycap> Search</span>
        <span className="flex items-center gap-2 text-sm text-neutral-400"><Keycap>Esc</Keycap> Close</span>
      </Example>

      <Example name="useMenu" className="md:col-span-2 z-10"
               code={`const menu = useMenu();\n<Key {...menu.triggerProps}>View</Key>\n{menu.open && <div {...menu.panelProps()} className="raised">…</div>}`}>
        <Menu />
        <span className="text-sm text-neutral-400">Keyboard, focus return and click-away are handled.</span>
      </Example>
    </div>
  );
}

function Material() {
  return (
    <section id="material" aria-labelledby="material-title" className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <h2 id="material-title" className="text-2xl font-bold tracking-tight">Or just the CSS</h2>
        <p className="max-w-xl text-neutral-400">
          The material is a handful of Tailwind utilities, so it works on plain HTML too.
        </p>
      </div>
      <div className="grid grid-cols-2 gap-6 md:grid-cols-5">
        {SURFACES.map(([name, use]) => (
          <div key={name} className={cx("flex aspect-square flex-col justify-end gap-1 rounded-2xl p-4", SURFACE_CLASS[name])}>
            <code className="font-mono text-sm font-bold text-neutral-100">{name}</code>
            <span className="text-xs text-neutral-400">{use}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function Demo() {
  const [theme, toggle] = useTheme("extruded-theme");
  return (
    <div id="top" className="mx-auto flex max-w-5xl flex-col gap-16 px-5 py-6 md:px-8">
      <header className="flex items-center justify-between gap-4">
        <span className="text-lg font-bold tracking-tight">extruded</span>
        <nav className="flex items-center gap-3">
          <KeyLink href={REPO}>GitHub</KeyLink>
          <ThemeKey theme={theme} onToggle={toggle} />
        </nav>
      </header>

      <main className="flex flex-col gap-20">
        <section className="grid items-center gap-12 md:grid-cols-2">
          <div className="flex flex-col items-start gap-6">
            <h1 className="text-balance text-4xl font-bold leading-tight tracking-tight md:text-5xl">
              Controls that look like you could press them
            </h1>
            <p className="text-pretty text-lg leading-relaxed text-neutral-300">
              Keys, wells, switches and sliders cut from one sheet of material. CSS for
              Tailwind v4, with a thin React layer on top.
            </p>
            <div className="flex flex-wrap gap-4">
              <KeyLink href={`${REPO}#install`} tone="accent" className="px-5 py-3">Install</KeyLink>
              <KeyLink href="#components" className="px-5 py-3">See the components</KeyLink>
            </div>
          </div>
          <div data-shot="hero"><Metronome /></div>
        </section>

        <section aria-labelledby="components-title" className="flex flex-col gap-5">
          <h2 id="components-title" className="text-2xl font-bold tracking-tight">Components</h2>
          <Components />
        </section>

        <Material />
      </main>

      <footer className="pb-6 text-sm text-neutral-400">
        Set in <a className="underline underline-offset-4" href="https://github.com/sharanda/manrope">Manrope</a>.
      </footer>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(<Demo />);
