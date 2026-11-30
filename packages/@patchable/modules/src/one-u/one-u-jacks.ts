import type { Control } from '@patchable/spec';

/** The two rows controls sit in, and the line their names are on below. */
export const rows = { top: 42, bottom: 80, names: 102 };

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
