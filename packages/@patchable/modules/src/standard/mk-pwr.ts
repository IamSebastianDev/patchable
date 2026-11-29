import type { ModuleSpec } from '@patchable/spec';

/** A small power supply with a light of its own. */
export const mkPwr: ModuleSpec = {
  name: 'MK PWR',
  creator: 'Make Krach',
  description: 'Power supply for modules in the rack.',
  label: 'MK PWR',
  category: 'Power',
  tags: ['power', 'supply', 'psu'],
  hp: 6,
  color: 'graphite',
  finish: 'machined',
  controls: [
    {
      kind: 'meter',
      id: 'load',
      x: 45,
      y: 129.5,
      color: 'chalk',
    },
    {
      kind: 'switch',
      id: 'power',
      name: 'Power',
      description: 'Switches on the modules this supply feeds.',
      x: 45,
      y: 296,
      options: ['off', 'on'],
      labels: ['off', 'on'],
    },
    {
      kind: 'label',
      id: 'caption',
      x: 45,
      y: 342.5,
      text: 'Power',
    },
    {
      kind: 'label',
      id: 'rating',
      x: 45,
      y: 75.5,
      text: '400 mA',
      plate: true,
    },
    {
      kind: 'led',
      id: 'led1',
      x: 45,
      y: 250.5,
      behaviour: 'gate',
      threshold: 0,
      color: 'moss',
    },
    {
      kind: 'decal',
      id: 'decal1',
      x: 45,
      y: 380,
      shape: 'half',
      size: 308,
      color: 'mustard',
      blend: 'overlay',
    },
  ],
  nodes: [
    {
      id: 'psu',
      type: 'supply',
      params: {
        capacity: 400,
        headers: 8,
      },
    },
  ],
  wires: [
    ['psu.load', 'load'],
    ['psu.load', 'led1'],
    ['power', 'psu.on'],
  ],
};
