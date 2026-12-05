import { valueAt } from '@patchable/spec';
import type { RackModule } from '../rack/create-rack-module.js';
import type { CcMessage } from './read-cc.js';

/**
 * Turns every knob that follows a control change to where that now stands. Only
 * the values are written: screen and sound follow them as they do a turn by hand.
 */
export const applyCc = (modules: readonly RackModule[], message: CcMessage) =>
  modules.forEach(({ spec, values, mappings }) =>
    spec.controls.forEach((control) => {
      if (control.kind !== 'knob') return;

      const mapping = mappings()[control.id];
      const follows =
        mapping?.cc === message.cc &&
        mapping.channel === message.channel &&
        mapping.device === message.device;
      if (!follows) return;

      const { min, max, curve, format } = control;
      const range = { min, max, curve, whole: format === 'whole' };
      values[control.id]?.set(valueAt(range, message.position));
    }),
  );
