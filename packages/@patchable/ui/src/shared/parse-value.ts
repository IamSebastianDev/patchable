import type { ValueFormat } from '@patchable/spec';
import { NOTE_NAMES } from './note-name.js';

/** A typed number, with either mark for the decimals. Nothing, where it is none. */
const number = (text: string) => {
  const found = Number(text.trim().replace(',', '.'));

  return text.trim() === '' || !Number.isFinite(found) ? undefined : found;
};

const scaled = (text: string, by: number) => {
  const found = number(text);

  return found === undefined ? undefined : found * by;
};

/** `C#2`, or the semitones above C1 as a number. */
const note = (text: string) => {
  const [, name, octave] = /^\s*([a-g]#?)\s*(-?\d+)\s*$/i.exec(text) ?? [];
  const within = NOTE_NAMES.indexOf(name?.toUpperCase() ?? '');

  return within < 0 ? number(text) : (Number(octave) - 1) * 12 + within;
};

type Reader = (text: string, current: number) => number | undefined;

const readers: Readonly<Record<ValueFormat, Reader>> = {
  note,
  whole: number,
  percent: (text) => scaled(text.replace('%', ''), 0.01),
  hz: (text) => {
    const [, amount = '', thousand] = /^(.*?)\s*(k)?\s*(?:hz)?\s*$/i.exec(text) ?? [];

    return scaled(amount, thousand ? 1000 : 1);
  },
  // Without a unit, it is in the one the value is shown in.
  time: (text, current) => {
    const [, amount = '', unit = current < 1 ? 'ms' : 's'] =
      /^(.*?)\s*(ms|s)?\s*$/i.exec(text) ?? [];

    return scaled(amount, unit.toLowerCase() === 'ms' ? 0.001 : 1);
  },
};

type Options = {
  readonly text: string;
  readonly format: ValueFormat | undefined;
  readonly current: number;
};

/** What was typed, read the way the value is printed. */
export const parseValue = ({ text, format, current }: Options) =>
  format ? readers[format](text, current) : number(text);
