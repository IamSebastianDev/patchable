import { announceChanged, Rack } from '@patchable/ui';
import { changed } from '../state/changed.js';
import { choices } from '../state/choices.js';
import { patchFiles as files } from '../state/patch-files.js';
import { rack } from '../state/rack.js';

/** Says once what has changed under the rack since it was last looked at. */
const announce = () => {
  const names = changed();
  if (names.length === 0) return;

  changed.set([]);
  void announceChanged(names);
};

export const RackPage = () => {
  const { modules, cables, powered, screws, size, cableColor, supply, wired, load, tripped } = rack;

  queueMicrotask(announce);

  return Rack({
    modules,
    cables,
    powered,
    screws,
    size,
    cableColor,
    supply,
    wired,
    load,
    tripped,
    choices,
    files,
    onPower: rack.togglePower,
    onPlug: rack.plug,
    onUnplug: rack.unplug,
    onScrews: rack.setScrews,
    onAdd: rack.add,
    onRemove: rack.remove,
    onMove: rack.move,
    onResize: rack.resize,
    onCableColor: rack.setCableColor,
    onRecolor: rack.recolor,
    onSupply: rack.setSupply,
    onMoveSupply: rack.moveSupply,
    onRemoveSupply: rack.removeSupply,
  });
};
