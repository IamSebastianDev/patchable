import type { Control } from '@patchable/spec';
import { ribbon } from './ribbon.js';

/** The two rows controls sit in, and the line their names are on below. */
export const rows = { top: 42, bottom: 80, names: 102 };

type Plate = {
  /** The middle of the plate across the panel, and how wide it is. */
  readonly x: number;
  readonly width: number;
};

type Panel = {
  readonly hp: number;
  /** The shaded plate the outputs and their names sit on, if there are any. */
  readonly plate?: Plate;
};

/**
 * What every 1U panel has printed on it: the ribbon, and under its outputs a
 * shaded plate. The name at the top is the panel's own title.
 */
export const oneUPanel = ({ hp, plate }: Panel): Control[] => [
  { kind: 'line', id: 'ribbon', x: 0, y: 0, d: ribbon(hp * 15), width: 0, filled: true },
  ...(plate
    ? [
        {
          kind: 'decal',
          id: 'plate',
          shape: 'square',
          x: plate.x,
          y: 90,
          size: plate.width,
          height: 48,
          rounding: 27,
          color: 'pewter',
          blend: 'multiply',
        } as const,
      ]
    : []),
];

type Jack = {
  readonly id: string;
  readonly dir: 'in' | 'out';
  readonly text: string;
  readonly x: number;
  readonly gate?: boolean;
  readonly normal?: string;
};

/** Jacks along the bottom row, each named below; an output's name is on the plate. */
export const oneUJacks = (jacks: readonly Jack[]): Control[] =>
  jacks.flatMap(({ text, ...jack }): Control[] => [
    { kind: 'jack', y: rows.bottom, ...jack },
    {
      kind: 'label',
      id: `${jack.id}_name`,
      text,
      x: jack.x,
      y: rows.names,
      size: 7,
      ...(jack.dir === 'out' && { color: 'chalk' }),
    },
  ]);
