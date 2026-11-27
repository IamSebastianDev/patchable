import { grain } from '@grainular/grains';
import type { Control } from '@patchable/spec';
import type { ControlModel } from './control-model.js';

type SpecOf = { [K in Control['kind']]: Extract<Control, { kind: K }> };

const base = ({ id, label, x, y }: Control) => ({
  id: grain(id),
  label: grain(label),
  x: grain(x),
  y: grain(y),
});

const range = <K extends 'knob' | 'slider'>(kind: K, spec: SpecOf['knob' | 'slider']) => ({
  kind,
  ...base(spec),
  min: grain(spec.min),
  max: grain(spec.max),
  default: grain(spec.default),
  curve: grain(spec.curve),
});

/** How the model of each kind of control is built from its spec. */
const builders: { readonly [K in Control['kind']]: (spec: SpecOf[K]) => ControlModel } = {
  knob: (spec) => range('knob', spec),
  slider: (spec) => range('slider', spec),
  switch: (spec) => ({
    kind: 'switch',
    ...base(spec),
    options: grain(spec.options),
    labels: grain(spec.labels),
    default: grain(spec.default),
  }),
  button: (spec) => ({
    kind: 'button',
    ...base(spec),
    mode: grain(spec.mode),
    default: grain(spec.default),
  }),
  jack: (spec) => ({
    kind: 'jack',
    ...base(spec),
    dir: grain(spec.dir),
    gate: grain(spec.gate),
    // Filled in once every control exists, as it points at one of them.
    normal: grain<ControlModel | undefined>(undefined),
  }),
  led: (spec) => ({ kind: 'led', ...base(spec) }),
  scope: (spec) => ({ kind: 'scope', ...base(spec) }),
};

export const createControlModel = <K extends Control['kind']>(spec: SpecOf[K] & { kind: K }) =>
  builders[spec.kind](spec);
