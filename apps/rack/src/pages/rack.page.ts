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
  const { modules, cables, powered, screws, size, move: onMove, resize: onResize } = rack;
  const { togglePower: onPower, plug: onPlug, unplug: onUnplug, setScrews: onScrews } = rack;
  const {
    add: onAdd,
    remove: onRemove,
    cableColor,
    setCableColor: onCableColor,
    recolor: onRecolor,
  } = rack;
  const props = {
    modules,
    choices,
    cables,
    powered,
    screws,
    size,
    files,
    onMove,
    onResize,
    cableColor,
  };

  queueMicrotask(announce);

  return Rack({
    ...props,
    onPower,
    onPlug,
    onUnplug,
    onScrews,
    onAdd,
    onRemove,
    onCableColor,
    onRecolor,
  });
};
