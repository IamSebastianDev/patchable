import type { Control, ModuleSpec } from '@patchable/spec';

/** A normal pointing at the removed jack goes with it. */
const withoutNormalTo = (id: string) => (control: Control) => {
  if (control.kind !== 'jack' || control.normal !== id) return control;

  const { normal: _, ...rest } = control;
  return rest;
};

/** Removes a control, and everything that referred to it. */
export const removeControl = (id: string) => (spec: ModuleSpec) => ({
  ...spec,
  controls: spec.controls.filter((control) => control.id !== id).map(withoutNormalTo(id)),
  wires: spec.wires.filter(([from, to]) => from !== id && to !== id),
});
