import { presetControls, type ModuleSpec } from '@patchable/spec';
import { createValues } from '../rack/create-values.js';

type Options = {
  readonly spec: ModuleSpec;
  readonly kept: Readonly<Record<string, number>>;
};

const normalized = (control: ReturnType<typeof presetControls>[number], value: number) => {
  if (control.kind === 'knob' || control.kind === 'slider') {
    return Math.min(control.max, Math.max(control.min, value));
  }
  if (control.kind === 'switch') {
    return Math.max(0, Math.min(control.options.length - 1, Math.round(value)));
  }
  return Number(value > 0);
};

/** Old presets follow today's controls and ranges; new controls start at their defaults. */
export const recallValues = ({ spec, kept }: Options) => {
  const defaults = createValues({ spec });

  return Object.fromEntries(
    presetControls(spec).map((control) => {
      const { id } = control;
      return [id, normalized(control, kept[id] ?? defaults[id]!())];
    }),
  );
};
