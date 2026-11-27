import { Rack } from '@patchable/ui';
import { rack } from '../state/rack.js';

export const RackPage = () => {
  const { modules, cables, powered, togglePower: onPower, plug: onPlug, unplug: onUnplug } = rack;

  return Rack({ modules, cables, powered, onPower, onPlug, onUnplug });
};
