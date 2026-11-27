import { Rack } from '@patchable/ui';
import { choices } from '../state/choices.js';
import { rack } from '../state/rack.js';

export const RackPage = () => {
  const { modules, cables, powered, screws } = rack;
  const { togglePower: onPower, plug: onPlug, unplug: onUnplug, setScrews: onScrews } = rack;
  const { add: onAdd, remove: onRemove } = rack;
  const props = { modules, choices, cables, powered, screws };

  return Rack({ ...props, onPower, onPlug, onUnplug, onScrews, onAdd, onRemove });
};
