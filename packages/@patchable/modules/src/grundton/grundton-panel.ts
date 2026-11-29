import type { Control } from '@patchable/spec';
import { overtones } from './overtones.js';

type Panel = {
  readonly hp: number;
  readonly title: string;
  /** Whether the knobs are ruled off from the jacks. */
  readonly ruled?: boolean;
};

/**
 * What every Grundton panel of one width has printed on it: the name on its white
 * header, the overtones with their two lamps behind, the rule and the maker.
 */
export const grundtonPanel = ({ hp, title, ruled = true }: Panel): Control[] => {
  const width = hp * 15;
  const middle = width / 2;
  // A panel of 4 HP or less has its screws in the middle, where the name and the
  // maker would be: the name moves down and the maker is left off.
  const narrow = hp <= 4;
  const printed = { locked: true, color: 'chalk' } as const;
  const lamp = (id: string, x: number): Control => ({
    kind: 'led',
    id,
    x,
    y: 56,
    size: width / 6,
    behind: 'overtones',
    ...printed,
  });

  return [
    {
      kind: 'decal',
      id: 'header',
      x: middle,
      y: 15,
      shape: 'square',
      size: width,
      height: 30,
      ...printed,
    },
    {
      kind: 'label',
      id: 'title',
      x: middle,
      y: narrow ? 22 : 17,
      text: title,
      size: 12,
      color: 'graphite',
    },
    {
      kind: 'line',
      id: 'overtones',
      x: 0,
      y: 0,
      d: overtones(width),
      width: 0,
      filled: true,
      ...printed,
    },
    lamp('lamp_left', width / 4),
    lamp('lamp_right', (width * 3) / 4),
    ...(ruled
      ? [
          {
            kind: 'line',
            id: 'rule',
            x: 0,
            y: 0,
            d: `M 0 250 L ${width} 250`,
            width: 0.75,
            ...printed,
          } as const,
        ]
      : []),
    ...(narrow
      ? []
      : [
          {
            kind: 'label',
            id: 'maker',
            x: middle,
            y: 370,
            text: 'Grundton',
            size: 7,
            locked: true,
          } as const,
        ]),
  ];
};
