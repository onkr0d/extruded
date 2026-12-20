import { useEffect, useRef, useState } from "react";
import { Key, Panel, Pill, Segmented, Select, Slider, Stepper, Switch, Well } from "../src/index";

const MIN = 40;
const MAX = 220;
const SOUNDS = { Click: 1600, Wood: 900, Low: 440 };
type Sound = keyof typeof SOUNDS;

const tempoName = (bpm: number) =>
  bpm < 60 ? "Largo" : bpm < 76 ? "Adagio" : bpm < 108 ? "Andante" : bpm < 120 ? "Moderato"
    : bpm < 168 ? "Allegro" : "Presto";

function tick(audio: AudioContext, frequency: number) {
  const now = audio.currentTime;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.frequency.value = frequency;
  gain.gain.setValueAtTime(0.25, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
  osc.connect(gain).connect(audio.destination);
  osc.start(now);
  osc.stop(now + 0.07);
}

/** A working metronome, built only from the library's parts. */
export function Metronome() {
  const [bpm, setBpm] = useState(96);
  const [beats, setBeats] = useState(4);
  const [sound, setSound] = useState<Sound>("Wood");
  const [accent, setAccent] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [beat, setBeat] = useState(0);
  const audio = useRef<AudioContext | null>(null);

  // Each beat schedules the next, so a tempo change applies from the beat after it.
  useEffect(() => {
    if (!playing) return;
    const id = setTimeout(() => setBeat((b) => (b + 1) % beats), 60_000 / bpm);
    return () => clearTimeout(id);
  }, [playing, beat, beats, bpm]);

  useEffect(() => {
    if (playing && audio.current) {
      tick(audio.current, SOUNDS[sound] * (accent && beat === 0 ? 1.5 : 1));
    }
    // Only a new beat makes a sound, not a changed setting.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, beat]);

  const toggle = () => {
    // Browsers only allow sound that starts from a click.
    audio.current ??= new AudioContext();
    void audio.current.resume();
    setBeat(0);
    setPlaying(!playing);
  };

  return (
    <Panel className="flex flex-col gap-5 p-6" role="group" aria-label="Metronome">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-baseline gap-2">
          <span className="num glow-accent text-6xl font-bold text-accent">{bpm}</span>
          <span className="text-sm text-neutral-400">bpm</span>
        </div>
        <Pill>{tempoName(bpm)}</Pill>
      </div>

      <Well deep className="flex gap-3 p-4" aria-hidden="true">
        {Array.from({ length: beats }, (_, i) => (
          <span key={i} data-lit={i === beat || undefined}
                className="h-3 flex-1 rounded-full bg-neutral-700/30 data-lit:bg-accent data-lit:shadow-(--glow-accent-box)" />
        ))}
      </Well>

      <Slider aria-label="Tempo" min={MIN} max={MAX} value={bpm}
              onChange={(e) => setBpm(e.target.valueAsNumber)} />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <Segmented label="Beats per bar" options={[2, 3, 4, 6]} value={beats}
                   onChange={(n) => { setBeats(n); setBeat(0); }} itemClassName="min-w-10" />
        <Stepper label="Tempo" value={bpm} onChange={setBpm} min={MIN} max={MAX} />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <label className="flex items-center gap-3 text-sm text-neutral-300">
          <Switch checked={accent} onChange={(e) => setAccent(e.target.checked)} /> Accent first beat
        </label>
        <Select aria-label="Sound" value={sound} onChange={(e) => setSound(e.target.value as Sound)}>
          {Object.keys(SOUNDS).map((s) => <option key={s}>{s}</option>)}
        </Select>
      </div>

      <Key tone="accent" on={playing} onClick={toggle} className="py-3">{playing ? "Stop" : "Start"}</Key>
    </Panel>
  );
}
