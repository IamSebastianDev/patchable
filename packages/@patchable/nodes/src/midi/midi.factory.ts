import type { MenuView } from '@patchable/spec';
import type { NodeFactory } from '../instance/node-instance.factory.js';
import { midiMenu } from './midi-menu.js';
import { midiSourceOf } from './midi-source-of.js';
import { midi } from './midi.manifest.js';

/** How long a pulse is up, in seconds. */
const PULSE = 0.005;
/** The note that is no volts: middle C. */
const MIDDLE_C = 60;
/** A clock ticks 24 times a quarter note, so this many make a sixteenth. */
const TICKS = 6;

const LINES = ['pitch', 'gate', 'trigger', 'velocity', 'bend', 'mod', 'control', 'clock'] as const;

type Line = (typeof LINES)[number];

export const createMidi: NodeFactory = (context, params = {}) => {
  const source = midiSourceOf(context);
  const lines = new Map(
    LINES.map((name) => [name, new ConstantSourceNode(context, { offset: 0 })]),
  );
  lines.forEach((line) => line.start());
  // An end for the view too, as every output has one, which carries nothing.
  const shown = new GainNode(context);

  const chosen = { device: 'all', channel: 'all' };
  let controller = Number(params['ccNumber'] ?? midi.inputs.ccNumber.default);
  // The notes held down, the latest last.
  let held: readonly number[] = [];
  let ticks = 0;
  // The same until something about it changes, so that it is not drawn anew.
  let menu: MenuView | undefined;

  const write = (name: Line, value: number, at = context.currentTime) =>
    lines.get(name)!.offset.setValueAtTime(value, at);
  const pulse = (name: Line) => {
    const now = context.currentTime;
    write(name, 1, now);
    write(name, 0, now + PULSE);
  };

  // The latest of what is held sounds; with nothing held the pitch stays.
  const sound = () => {
    const note = held.at(-1);
    if (note !== undefined) write('pitch', (note - MIDDLE_C) / 12);
    write('gate', note === undefined ? 0 : 1);
  };
  const release = () => {
    held = [];
    sound();
  };

  const down = (note: number, velocity: number) => {
    held = [...held.filter((other) => other !== note), note];
    write('velocity', velocity / 127);
    sound();
    pulse('trigger');
  };
  const up = (note: number) => {
    held = held.filter((other) => other !== note);
    sound();
  };

  const controlChange = (number: number, value: number) => {
    // All sound off, and all notes off.
    if (number === 120 || number === 123) return release();

    if (number === 1) write('mod', value / 127);
    if (number === controller) write('control', value / 127);
  };

  // Messages that belong to a channel, by their kind.
  const voiced: Readonly<Record<number, (first: number, second: number) => void>> = {
    // A note on at no speed is how many devices say note off.
    0x90: (note, velocity) => (velocity > 0 ? down(note, velocity) : up(note)),
    0x80: up,
    0xb0: controlChange,
    0xe0: (low, high) => write('bend', ((high << 7) + low - 8192) / 8192),
  };
  // Messages of the whole device: its clock, and its start.
  const timed: Readonly<Record<number, () => void>> = {
    0xf8: () => {
      if (ticks % TICKS === 0) pulse('clock');
      ticks += 1;
    },
    0xfa: () => (ticks = 0),
  };

  const hear = (device: string, bytes: ArrayLike<number>) => {
    if (chosen.device !== 'all' && chosen.device !== device) return;

    const [status = 0, first = 0, second = 0] = Array.from(bytes);
    if (status >= 0xf0) return timed[status]?.();
    if (chosen.channel !== 'all' && Number(chosen.channel) !== (status & 0x0f) + 1) return;

    voiced[status & 0xf0]?.(first, second);
  };

  const unlisten = source?.listen(hear);
  const unwatch = source?.watch(() => (menu = undefined));

  const view = () => (menu ??= midiMenu({ devices: source?.devices() ?? [], ...chosen }));

  const choose = (item: string, value: string) => {
    if (item !== 'device' && item !== 'channel') return;
    if (chosen[item] === value) return;

    chosen[item] = value;
    menu = undefined;
    // What was held is no longer heard to be let go.
    release();
  };

  const dispose = () => {
    unlisten?.();
    unwatch?.();
    [...lines.values(), shown].forEach((part) => part.disconnect());
  };

  return {
    inputs: {
      // A wire from a knob carries no signal, as its setter does the work.
      ccNumber: {
        set: (value) => (controller = Math.round(Number(value))),
        connect: () => undefined,
      },
    },
    outputs: { ...Object.fromEntries(lines), view: shown },
    view,
    choose,
    dispose,
  };
};
