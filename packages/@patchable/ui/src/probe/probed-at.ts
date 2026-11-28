import type { Cable, Plug } from '@patchable/spec';
import type { Probed } from './create-probing.js';

type Options = {
  /** The jack element under the pointer, if one is. */
  readonly jack: HTMLElement | null;
  /** The input of the cable under the pointer, if no jack is and one is. */
  readonly input: string | undefined;
  readonly cables: readonly Cable[];
  readonly event: PointerEvent;
};

const named = ({ module, jack }: Plug) => `${module}.${jack}`;

/** What there is to probe under the pointer. */
export const probedAt = ({ jack, input, cables, event }: Options): Probed | undefined => {
  if (jack) {
    return { on: 'jack', plug: { module: jack.dataset['module']!, jack: jack.dataset['jack']! } };
  }

  const cable = cables.find(({ to }) => named(to) === input);

  return cable && { on: 'cable', plug: cable.from, at: { x: event.clientX, y: event.clientY } };
};
