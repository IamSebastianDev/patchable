import { grain } from '@grainular/grains';
import { html } from '@grainular/nord';
import type { ControlHost } from './control-host.js';

/**
 * A panel being designed: knobs turn their own default, LEDs show lit so that
 * their colour can be judged, and with nothing to patch to, jacks do nothing.
 */
export const designHost: ControlHost = {
  module: 'draft',
  value: (control) => control.default,
  glow: () => grain(1),
  jack: () => ({ state: grain('idle'), behaviour: html`` }),
};
