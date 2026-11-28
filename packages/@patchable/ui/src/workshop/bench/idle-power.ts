import { grain } from '@grainular/grains';
import type { PowerState } from '../../rack/power-state.js';

/** On a bench everything has power, and there is no supply to switch. */
export const idlePower: PowerState = {
  powered: grain(true),
  tripped: grain(false),
  load: grain(0),
  onPower: () => undefined,
};
