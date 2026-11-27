import type { Control, ModuleSpec } from '@patchable/spec';

type Options = {
  readonly id: string;
  readonly change: (control: Control) => Control;
};

export const updateControl =
  ({ id, change }: Options) =>
  (spec: ModuleSpec) => ({
    ...spec,
    controls: spec.controls.map((control) => (control.id === id ? change(control) : control)),
  });
