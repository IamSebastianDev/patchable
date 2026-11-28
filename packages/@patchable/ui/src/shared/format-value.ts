import type { ValueFormat } from '@patchable/spec';
import { noteName } from './note-name.js';

const figures = (value: number) => String(Number(value.toPrecision(3)));

const printed: Readonly<Record<ValueFormat, (value: number) => string>> = {
  note: noteName,
  whole: (value) => String(Math.round(value)),
  percent: (value) => `${figures(value * 100)}%`,
  hz: (value) => (value < 1000 ? `${figures(value)} Hz` : `${figures(value / 1000)} kHz`),
  time: (value) => (value < 1 ? `${figures(value * 1000)} ms` : `${figures(value)} s`),
};

/** A value in the words of its format; to three figures where it has none. */
export const formatValue = (value: number, format?: ValueFormat) => {
  if (!Number.isFinite(value)) return '';

  return format ? printed[format](value) : figures(value);
};
