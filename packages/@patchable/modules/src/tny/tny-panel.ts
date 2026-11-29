import type { Control } from '@patchable/spec';

type Jack = {
  readonly id: string;
  readonly dir: 'in' | 'out';
  readonly text: string;
  readonly y: number;
  readonly gate?: boolean;
};

type Panel = {
  readonly title: string;
  readonly jacks: readonly Jack[];
};

/** A single column between the mounting holes of a 30px faceplate. */
export const tnyPanel = ({ title, jacks }: Panel): Control[] => [
  {
    kind: 'decal',
    id: 'maker_strip',
    shape: 'square',
    x: 15,
    y: 27,
    size: 30,
    height: 14,
    color: 'coal',
  },
  { kind: 'label', id: 'maker', text: 'TNY', x: 15, y: 27, size: 10, color: 'chalk' },
  { kind: 'label', id: 'title', text: title, x: 15, y: 48, size: 8 },
  { kind: 'line', id: 'header_rule', x: 4, y: 62, d: 'M 0 0 H 22', width: 1, color: 'graphite' },
  ...jacks.flatMap(({ text, ...jack }): Control[] => [
    { kind: 'jack', x: 15, ...jack },
    {
      kind: 'label',
      id: `${jack.id}_name`,
      text,
      x: 15,
      y: jack.y + 22,
      size: 8,
      plate: jack.dir === 'out',
    },
  ]),
];
