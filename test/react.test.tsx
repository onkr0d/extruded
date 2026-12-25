import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import {
  Key, KeyLink, Listbox, Segmented, Select, Slider, Stepper, Switch, ThemeKey, useMenu, useTheme,
} from "../src/index";

beforeEach(() => {
  localStorage.clear();
  document.documentElement.removeAttribute("data-theme");
});
afterEach(cleanup);

test("Key only claims to be a toggle when `on` is passed", () => {
  const ui = render(<><Key>plain</Key><Key on={false}>off</Key><Key on>on</Key></>);
  const pressed = (name: string) => ui.getByText(name).getAttribute("aria-pressed");
  expect(pressed("plain")).toBeNull();
  expect(pressed("off")).toBe("false");
  expect(pressed("on")).toBe("true");
});

test("Segmented handles boolean values", async () => {
  const onChange = mock();
  const ui = render(
    <Segmented options={[{ value: false, label: "Show" }, { value: true, label: "Hide" }]}
               value={false} onChange={onChange} />);
  await userEvent.click(ui.getByText("Hide"));
  expect(onChange).toHaveBeenCalledWith(true);
});

function Trim({ onChange }: { onChange: (n: number) => void }) {
  const [v, setV] = useState(2);
  return <Stepper label="trim" value={v} min={-5} max={5} format={(n) => `${n}s`}
                  onChange={(n) => { setV(n); onChange(n); }} />;
}

test("Stepper commits typed values on Enter and clamps them", async () => {
  const onChange = mock();
  const ui = render(<Trim onChange={onChange} />);
  const input = ui.getByRole("textbox") as HTMLInputElement;
  expect(input.value).toBe("2s");
  await userEvent.click(input);
  await userEvent.clear(input);
  await userEvent.keyboard("99{Enter}");
  expect(onChange.mock.calls).toEqual([[5]]);
  expect(input.value).toBe("5s");
  expect((ui.getByLabelText("increase trim") as HTMLButtonElement).disabled).toBe(true);
});

test("Stepper discards the draft on Escape, and a lone minus", async () => {
  const onChange = mock();
  const ui = render(<Trim onChange={onChange} />);
  const input = ui.getByRole("textbox") as HTMLInputElement;
  await userEvent.click(input);
  await userEvent.clear(input);
  await userEvent.keyboard("4{Escape}");
  await userEvent.click(input);
  await userEvent.clear(input);
  await userEvent.keyboard("-{Enter}");
  expect(onChange).not.toHaveBeenCalled();
  expect(input.value).toBe("2s");
});

function Menu() {
  const m = useMenu();
  return (
    <>
      <div ref={m.wrapRef}>
        <Key {...m.triggerProps}>open</Key>
        {m.open && <div {...m.panelProps()} role="dialog"><button>one</button><button>two</button></div>}
      </div>
      <button>outside</button>
    </>
  );
}

test("useMenu: Escape closes, returns focus, and hides keys from window", async () => {
  const onWindowKey = mock();
  window.addEventListener("keydown", onWindowKey);
  const ui = render(<Menu />);
  await userEvent.click(ui.getByText("open"));
  expect(document.activeElement).toBe(ui.getByRole("dialog"));
  await userEvent.keyboard("j{Escape}");
  expect(ui.queryByRole("dialog")).toBeNull();
  expect(document.activeElement).toBe(ui.getByText("open"));
  expect(onWindowKey).not.toHaveBeenCalled();
  window.removeEventListener("keydown", onWindowKey);
});

test("useMenu: Tab moves between controls and closes on the way out", async () => {
  const ui = render(<Menu />);
  await userEvent.click(ui.getByText("open"));
  await userEvent.tab();
  await userEvent.tab();
  expect(document.activeElement).toBe(ui.getByText("two"));
  await userEvent.tab();
  expect(document.activeElement).toBe(ui.getByText("outside"));
  expect(ui.queryByRole("dialog")).toBeNull();
});

function Toggle() {
  const [theme, toggle] = useTheme("demo");
  return <ThemeKey theme={theme} onToggle={toggle} />;
}

test("useTheme: toggling persists and keeps every instance in step", async () => {
  document.documentElement.setAttribute("data-theme", "dark");
  const ui = render(<><Toggle /><Toggle /></>);
  await userEvent.click(ui.getAllByLabelText("Switch to light mode")[0]!);
  await act(async () => {});
  expect(ui.getAllByLabelText("Switch to dark mode")).toHaveLength(2);
  expect(localStorage.getItem("demo")).toBe("light");
});

test("useTheme: restores the stored theme when there was no boot script", async () => {
  localStorage.setItem("demo", "light");
  render(<Toggle />);
  await act(async () => {});
  expect(document.documentElement.getAttribute("data-theme")).toBe("light");
});

test("KeyLink is a real link and passes link attributes through", () => {
  const ui = render(<KeyLink href="/clip.mp4" download="clip.mp4" tone="accent">Download</KeyLink>);
  const link = ui.getByRole("link", { name: "Download" });
  expect(link.getAttribute("href")).toBe("/clip.mp4");
  expect(link.getAttribute("download")).toBe("clip.mp4");
});

test("Select puts className on the wrapper and everything else on the select", async () => {
  const onChange = mock();
  const ui = render(
    <Select aria-label="sort" className="w-full" defaultValue="new" onChange={(e) => onChange(e.target.value)}>
      <option value="new">Newest</option><option value="old">Oldest</option>
    </Select>);
  const select = ui.getByRole("combobox", { name: "sort" });
  expect(select.parentElement!.className).toBe("ex-select w-full");
  await userEvent.selectOptions(select, "old");
  expect(onChange).toHaveBeenCalledWith("old");
});

test("Switch toggles from its label", async () => {
  const onChange = mock();
  const ui = render(<label>Loop <Switch onChange={(e) => onChange(e.target.checked)} /></label>);
  await userEvent.click(ui.getByText("Loop"));
  expect(onChange).toHaveBeenCalledWith(true);
  expect((ui.getByRole("switch") as HTMLInputElement).checked).toBe(true);
});

const fill = (el: HTMLElement) => Number(el.style.getPropertyValue("--fill"));

test("Slider fills up to its value, within its own range", () => {
  const ui = render(<Slider aria-label="s" min={10} max={50} value={20} onChange={() => {}} />);
  expect(fill(ui.getByRole("slider"))).toBe(0.25);
  ui.rerender(<Slider aria-label="s" min={10} max={50} value={999} onChange={() => {}} />);
  expect(fill(ui.getByRole("slider"))).toBe(1);
});

test("Slider is empty while a video's duration is unknown", () => {
  const ui = render(<Slider aria-label="s" max={NaN} value={NaN} onChange={() => {}} />);
  expect(fill(ui.getByRole("slider"))).toBe(0);
  ui.rerender(<Slider aria-label="s" max={60} value={30} onChange={() => {}} />);
  expect(fill(ui.getByRole("slider"))).toBe(0.5);
});

test("Slider keeps its fill in step when uncontrolled", () => {
  const ui = render(<Slider aria-label="s" defaultValue={20} />);
  const slider = ui.getByRole("slider") as HTMLInputElement;
  expect(fill(slider)).toBe(0.2);
  fireEvent.change(slider, { target: { value: "80" } });
  expect(fill(slider)).toBe(0.8);
});

const FRUIT = [
  "Apple", "Apricot", { value: "Banana", label: "Banana", disabled: true }, "Cherry",
];

function Fruit({ onChange }: { onChange?: (v: string) => void }) {
  const [v, setV] = useState("Apple");
  return <Listbox label="fruit" name="fruit" options={FRUIT} value={v}
                  onChange={(n) => { setV(n); onChange?.(n); }} />;
}

test("Listbox picks with the mouse, closes, and submits with a form", async () => {
  const ui = render(<form><Fruit /></form>);
  const box = ui.getByRole("combobox", { name: "fruit" });
  await userEvent.click(box);
  await userEvent.click(ui.getByRole("option", { name: "Cherry" }));
  expect(ui.queryByRole("listbox")).toBeNull();
  expect(document.activeElement).toBe(box);
  expect(new FormData(ui.container.querySelector("form")!).get("fruit")).toBe("Cherry");
});

test("Listbox arrows skip disabled options, and only Enter commits", async () => {
  const onChange = mock();
  const ui = render(<Fruit onChange={onChange} />);
  const box = ui.getByRole("combobox");
  const active = () => document.getElementById(box.getAttribute("aria-activedescendant")!)?.textContent;
  await userEvent.tab();
  await userEvent.keyboard("{ArrowDown}");
  expect(active()).toBe("Apple");
  await userEvent.keyboard("{ArrowDown}{ArrowDown}");
  expect(active()).toBe("Cherry");
  await userEvent.keyboard("{Escape}");
  expect(ui.queryByRole("listbox")).toBeNull();
  expect(onChange).not.toHaveBeenCalled();
  await userEvent.keyboard("{Enter}{End}{Enter}");
  expect(onChange.mock.calls).toEqual([["Cherry"]]);
});

test("Listbox ignores a click on a disabled option", async () => {
  const onChange = mock();
  const ui = render(<Fruit onChange={onChange} />);
  await userEvent.click(ui.getByRole("combobox"));
  await userEvent.click(ui.getByRole("option", { name: "Banana" }));
  expect(ui.getByRole("listbox")).toBeTruthy();
  expect(onChange).not.toHaveBeenCalled();
});

test("Listbox jumps to what is typed", async () => {
  const onChange = mock();
  const ui = render(<Fruit onChange={onChange} />);
  ui.getByRole("combobox").focus();
  await userEvent.keyboard("apr{Enter}");
  expect(onChange.mock.calls).toEqual([["Apricot"]]);
});

test("Listbox closes on a press outside, and stays closed after a pick inside a label", async () => {
  const ui = render(<><label>Pick <Listbox options={FRUIT} value="Apple" onChange={() => {}} /></label><p>outside</p></>);
  await userEvent.click(ui.getByRole("combobox"));
  await userEvent.click(ui.getByText("outside"));
  expect(ui.queryByRole("listbox")).toBeNull();
  await userEvent.click(ui.getByRole("combobox"));
  await userEvent.click(ui.getByRole("option", { name: "Cherry" }));
  expect(ui.queryByRole("listbox")).toBeNull();
});
