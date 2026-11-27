import type { ModuleSpec } from '@patchable/spec';

type Rating = {
  readonly name: string;
  readonly capacity: number;
  readonly headers: number;
  readonly hp: number;
};

/**
 * A power supply, which only a rack has a use for. There are more headers than
 * the capacity can feed, so power runs out first.
 */
export const supplyOf = ({ name, capacity, headers, hp }: Rating): ModuleSpec => ({
  name,
  title: 'PSU',
  category: 'Power',
  hp,
  supply: { capacity, headers },
  controls: [
    { id: 'rating', kind: 'label', text: `${capacity} mA`, x: (hp * 15) / 2, y: 312, plate: true },
  ],
  nodes: [],
  wires: [],
});
