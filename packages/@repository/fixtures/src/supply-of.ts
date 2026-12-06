import type { ModuleSpec } from '@patchable/spec';

type Rating = {
  readonly name: string;
  readonly capacity: number;
  readonly headers: number;
  readonly hp: number;
};

/**
 * A power supply: a switch and a meter wired to a supply node. There are more
 * headers than the capacity can feed, so power runs out first.
 */
export const supplyOf = ({ name, capacity, headers, hp }: Rating): ModuleSpec => {
  const x = (hp * 15) / 2;

  return {
    creator: 'Test',
    id: `Test:${name}`,
    name,
    label: 'PSU',
    category: 'Utilities',
    hp,
    controls: [
      { id: 'load', kind: 'meter', x, y: 130 },
      {
        id: 'power',
        kind: 'switch',
        name: 'Power',
        description: 'Switches on the modules this supply feeds.',
        options: ['off', 'on'],
        x,
        y: 232,
      },
      { id: 'caption', kind: 'label', text: 'Power', x, y: 268 },
      { id: 'rating', kind: 'label', text: `${capacity} mA`, x, y: 312, plate: true },
    ],
    nodes: [{ id: 'psu', type: 'supply', params: { capacity, headers } }],
    wires: [
      ['power', 'psu.on'],
      ['psu.load', 'load'],
    ],
  };
};
