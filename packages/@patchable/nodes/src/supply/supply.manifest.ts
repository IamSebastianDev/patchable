import { type NodeManifest, SUPPLY_DEFAULTS } from '@patchable/spec';

/**
 * Power for a rack. It makes no sound: a module with one is a supply, the switch
 * wired to `on` powers the rack, and a meter wired to `load` shows what is drawn.
 */
export const supply = {
  type: 'supply',
  inputs: {
    capacity: { type: 'value', default: SUPPLY_DEFAULTS.capacity, min: 1 },
    headers: { type: 'value', default: SUPPLY_DEFAULTS.headers, min: 1 },
    on: { type: 'enum', options: ['off', 'on'], default: 'off' },
  },
  outputs: { load: { type: 'sig' } },
} as const satisfies NodeManifest;
