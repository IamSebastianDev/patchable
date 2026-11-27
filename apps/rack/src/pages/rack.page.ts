import { Rack } from '@patchable/ui';
import { rack } from '../state/rack.js';

export const RackPage = () => {
  const { modules, cables, powered, screws } = rack;
  const { togglePower: onPower, plug: onPlug, unplug: onUnplug, setScrews: onScrews } = rack;

  return Rack({ modules, cables, powered, screws, onPower, onPlug, onUnplug, onScrews });
};
