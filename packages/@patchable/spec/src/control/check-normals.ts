import type { ModuleSpec } from '../module/module-schema.js';
import { error } from '../validation/error.js';

/**
 * A normal runs from one input jack to another. Its source may not be normalled
 * itself, which rules out chains and, with them, loops.
 */
export const checkNormals = ({ controls }: ModuleSpec) => {
  const inputs = controls.flatMap((control) =>
    control.kind === 'jack' && control.dir === 'in' ? [control] : [],
  );

  return controls.flatMap((control, index) => {
    if (control.kind !== 'jack' || control.normal === undefined) return [];

    const { id, dir, normal } = control;
    const source = inputs.find((input) => input.id === normal);
    if (dir === 'in' && source && source.normal === undefined) return [];

    const message = `${id}: only an input can be normalled, to an input that is not itself normalled.`;
    return [error('invalid-normal', `controls.${index}.normal`, message)];
  });
};
