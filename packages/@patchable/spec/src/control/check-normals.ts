import type { ModuleSpec } from '../module/module-schema.js';
import { error } from '../validation/error.js';

/** Inputs share a fallback; unused outputs can cascade into the next output. */
export const checkNormals = ({ controls }: ModuleSpec) => {
  const jacks = controls.flatMap((control) => (control.kind === 'jack' ? [control] : []));

  const loops = (id: string, seen: ReadonlySet<string> = new Set()): boolean => {
    if (seen.has(id)) return true;
    const next = jacks.find((jack) => jack.id === id)?.normal;
    return next !== undefined && loops(next, new Set([...seen, id]));
  };

  return controls.flatMap((control, index) => {
    if (control.kind !== 'jack' || control.normal === undefined) return [];

    const { id, dir, normal } = control;
    const other = jacks.find((jack) => jack.id === normal);
    if (dir === 'in' && other?.dir === 'in' && other.normal === undefined) return [];
    if (dir === 'out' && other?.dir === 'out' && !loops(id)) return [];

    const message = `${id}: a normal joins jacks of the same direction; input chains and output loops are not allowed.`;
    return [error('invalid-normal', `controls.${index}.normal`, message)];
  });
};
