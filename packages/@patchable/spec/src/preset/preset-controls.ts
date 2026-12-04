import type { ModuleSpec } from '../module/module-schema.js';
import type { Control } from '../control/control-schema.js';
import { supplyIn } from '../supply/supply-in.js';

type PresetControl = Extract<Control, { kind: 'knob' | 'slider' | 'switch' | 'button' }>;

/** Settings that can be recalled, excluding gestures and the rack's power switch. */
export const presetControls = (spec: ModuleSpec) => {
  const power = supplyIn(spec)?.switches ?? [];

  return spec.controls.filter(
    (control): control is PresetControl =>
      !power.includes(control.id) &&
      (control.kind === 'knob' ||
        control.kind === 'slider' ||
        control.kind === 'switch' ||
        (control.kind === 'button' && control.mode === 'toggle')),
  );
};
