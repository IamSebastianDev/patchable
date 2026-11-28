import type { NodeManifest } from '@patchable/spec';

/** Lets one of eight signals through: the one chosen, moved on by one at each rising
 * edge of `step`. */
export const selector = {
  type: 'selector',
  draw: 5,
  inputs: {
    a: { type: 'sig' },
    b: { type: 'sig' },
    c: { type: 'sig' },
    d: { type: 'sig' },
    e: { type: 'sig' },
    f: { type: 'sig' },
    g: { type: 'sig' },
    h: { type: 'sig' },
    step: { type: 'sig', gate: true },
    choice: { type: 'enum', options: ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'], default: 'a' },
  },
  outputs: { out: { type: 'sig' } },
} as const satisfies NodeManifest;
