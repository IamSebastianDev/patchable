import type { Control, ModuleSpec } from '@patchable/spec';

/** What can be put on a panel so far: the kinds the rack can play. */
const templates = {
  knob: { prefix: 'knob', control: { kind: 'knob', label: 'Knob', min: 0, max: 1, default: 0.5 } },
  input: { prefix: 'in', control: { kind: 'jack', label: 'In', dir: 'in' } },
  output: { prefix: 'out', control: { kind: 'jack', label: 'Out', dir: 'out' } },
} as const;

export type Part = keyof typeof templates;

/** The first of `prefix1`, `prefix2`, … that no control uses yet. */
const freeId = (controls: readonly Control[], prefix: string) => {
  const taken = new Set(controls.map(({ id }) => id));
  const candidates = Array.from({ length: controls.length + 1 }, (_, i) => `${prefix}${i + 1}`);

  return candidates.find((id) => !taken.has(id))!;
};

export const addControl = (part: Part) => (spec: ModuleSpec) => {
  const { prefix, control } = templates[part];
  const id = freeId(spec.controls, prefix);

  return { ...spec, controls: [...spec.controls, { id, ...control }] };
};
