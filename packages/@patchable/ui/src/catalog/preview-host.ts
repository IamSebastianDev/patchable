import { grain } from '@grainular/grains';
import type { ControlHost } from '../control/control-host.js';
import { designHost } from '../control/design-host.js';

/** A panel only to be looked at: dark LEDs, empty meters, and nothing played. */
export const previewHost: ControlHost = {
  ...designHost,
  module: 'preview',
  glow: () => grain(0),
  meter: () => ({ level: grain(0), text: grain(''), state: grain('ok') }),
};
