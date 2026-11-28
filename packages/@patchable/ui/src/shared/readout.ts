import { derived, type Grain } from '@grainular/grains';
import { noteName } from './note-name.js';

type Options = {
  readonly value: Grain<number>;
  /** Whether the value is semitones, to be printed as a note. */
  readonly format?: Grain<'note' | undefined> | undefined;
};

/** A value as printed below its control: to three figures, or as a note. */
export const readout = ({ value, format }: Options) =>
  derived(value, (current) => {
    if (!Number.isFinite(current)) return '';

    return format?.() === 'note' ? noteName(current) : String(Number(current.toPrecision(3)));
  });
