import { grain } from '@grainular/grains';
import type { ControlHost } from '../control/control-host.js';
import { designHost } from '../control/design-host.js';

/** A panel only to be looked at: dark LEDs, and nothing that is played. */
export const previewHost: ControlHost = {
  ...designHost,
  module: 'preview',
  glow: () => grain(0),
};
