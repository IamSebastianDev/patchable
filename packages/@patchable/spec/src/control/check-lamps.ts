import type { ModuleSpec } from '../module/module-schema.js';
import { error } from '../validation/error.js';

/** A lamp inside a part is an LED of the same panel. */
export const checkLamps = ({ controls }: ModuleSpec) => {
  const leds = new Set(controls.flatMap(({ id, kind }) => (kind === 'led' ? [id] : [])));

  return controls.flatMap((control, index) => {
    if (!('lamp' in control) || control.lamp === undefined) return [];

    return [control.lamp]
      .flat()
      .filter((id) => !leds.has(id))
      .map((id) =>
        error('invalid-control', `controls.${index}`, `${control.id}: lamp "${id}" is not an LED.`),
      );
  });
};
