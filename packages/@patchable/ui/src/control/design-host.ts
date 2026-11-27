import { grain } from '@grainular/grains';
import { createDirective } from '@grainular/nord';
import type { ControlHost } from './control-host.js';

/** Does nothing, but is a directive, which is all an element's tag can hold. */
const inert = createDirective(() => undefined);

/**
 * A panel being designed: knobs turn their own default, LEDs show lit so that
 * their colour can be judged, and with nothing to patch to, jacks do nothing.
 */
export const designHost: ControlHost = {
  module: 'draft',
  value: (control) => control.default,
  glow: () => grain(1),
  jack: () => ({ state: grain('idle'), behaviour: inert }),
};
