import { announceChanged, Rack } from '@patchable/ui';
import { editModule } from '../state/edit-module.js';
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
  const { modules, cables, power, screws, caseStyle, size, cableColor, wired, autowire } = rack;
  const { cableOpacity } = rack;

  queueMicrotask(announce);

  return Rack({
    modules,
    cables,
    power,
    screws,
    caseStyle,
    size,
    cableColor,
    cableOpacity,
    wired,
    choices,
    files,
    history: rack,
    onDuplicate: rack.duplicate,
    onEdit: (id) => void editModule(id),
    onReset: rack.reset,
    onUnpatch: rack.unpatch,
    autowire,
    onAutowire: rack.setAutowire,
    onConnectPower: rack.connectPower,
    onDisconnectPower: rack.disconnectPower,
    onPower: rack.togglePower,
    onPowerAll: rack.toggleAll,
    onPlug: rack.plug,
    onProbe: rack.probe,
    reading: rack.reading,
    onUnplug: rack.unplug,
    onScrews: rack.setScrews,
    onCaseStyle: rack.setCaseStyle,
    onAdd: rack.add,
    onRemove: rack.remove,
    onMove: rack.move,
    onResize: rack.resize,
    onRowKind: rack.setRowUtility,
    onCableColor: rack.setCableColor,
    onRecolor: rack.recolor,
    onCableOpacity: rack.setCableOpacity,
    onDim: rack.dim,
  });
};
