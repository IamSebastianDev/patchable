import type { NodeManifest } from '@patchable/spec';

const signal = { type: 'sig' } as const;
const gate = { type: 'sig', gate: true } as const;

/**
 * Holds a sound for others to read. With nothing picked on its `menu` it is the
 * last eight seconds of `left` and `right` (which hears `left` while nothing is
 * wired to it), held still while `freeze` is up; otherwise it is the sound of the
 * library picked there. While `record` is up `left` is also recorded, and kept
 * in the library as the sound picked once it falls.
 */
export const buffer = {
  type: 'buffer',
  draw: 15,
  inputs: { left: signal, right: signal, freeze: gate, record: gate },
  outputs: { sound: { type: 'sound' }, menu: { type: 'view' } },
} as const satisfies NodeManifest;
