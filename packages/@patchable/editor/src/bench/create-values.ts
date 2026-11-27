import { grain, type WritableGrain } from '@grainular/grains';
import type { ControlModel } from '../model/control-model.js';

/**
 * Where each knob of the draft is turned to while trying it out. This is not
 * part of the module: a knob starts at its default, and goes back there when the
 * default is changed.
 */
export const createValues = () => {
  const values = new WeakMap<ControlModel, WritableGrain<number>>();

  const create = (control: Extract<ControlModel, { kind: 'knob' | 'slider' }>) => {
    const value = grain(control.default());
    // Lasts exactly as long as the control, which holds the only way to it.
    control.default.subscribe(value.set);
    values.set(control, value);

    return value;
  };

  return (control: Extract<ControlModel, { kind: 'knob' | 'slider' }>) =>
    values.get(control) ?? create(control);
};
