import type { ModuleSpec } from '@patchable/spec';
import { freeId } from './free-id.js';

/** What can be put on a panel so far: the kinds the rack can play. */
const templates = {
  knob: { prefix: 'knob', control: { kind: 'knob', label: 'Knob', min: 0, max: 1, default: 0.5 } },
  input: { prefix: 'in', control: { kind: 'jack', label: 'In', dir: 'in' } },
  output: { prefix: 'out', control: { kind: 'jack', label: 'Out', dir: 'out' } },
} as const;

export type Part = keyof typeof templates;

export const addControl = (part: Part) => (spec: ModuleSpec) => {
  const { prefix, control } = templates[part];
  const id = freeId(spec.controls, prefix);

  return { ...spec, controls: [...spec.controls, { id, ...control }] };
};
