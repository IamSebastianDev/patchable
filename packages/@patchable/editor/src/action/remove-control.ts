import type { ControlModel } from '../model/control-model.js';
import type { ModuleModel } from '../model/module-model.js';

/**
 * Removes a control and what referred to it. References go first, so that no
 * step on the way points at something that is already gone.
 */
export const removeControl = ({ controls, wires }: ModuleModel, control: ControlModel) => {
  wires.update((all) => all.filter(({ from, to }) => from !== control && to !== control));
  controls().forEach((other) => {
    if (other.kind === 'jack' && other.normal() === control) other.normal.set(undefined);
    if (other.kind === 'led' && other.behind() === control) other.behind.set(undefined);
  });
  controls.update((all) => all.filter((other) => other !== control));
};
