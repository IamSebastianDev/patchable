import type { Cable, Plug } from '@patchable/spec';

/**
 * What is pointed at: `module:vco`, `jack:vco.out`, `cable:out.l` by its input,
 * or nothing. Plain text, so that pointing at the same thing again changes nothing.
 */
export type Spot = '' | `module:${string}` | `jack:${string}` | `cable:${string}`;

const named = ({ module, jack }: Plug) => `${module}.${jack}`;

/** Whether a cable has to do with what is pointed at. All do while nothing is. */
export const isLit = (spot: Spot, { from, to }: Cable) => {
  const [kind, name] = spot.split(':');
  const touching: Readonly<Record<string, () => boolean>> = {
    module: () => from.module === name || to.module === name,
    jack: () => named(from) === name || named(to) === name,
    cable: () => named(to) === name,
  };

  return touching[kind!]?.() ?? true;
};
