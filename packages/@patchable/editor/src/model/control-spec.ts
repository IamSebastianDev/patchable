import type { Control } from '@patchable/spec';
import type { ControlModel } from './control-model.js';
import { FULLY_ROUND } from './fully-round.js';
import { present } from './present.js';

type Kind = Control['kind'];
type ModelBy = { [K in Kind]: Extract<ControlModel, { kind: K }> };

type Base = Pick<ControlModel, 'id' | 'x' | 'y' | 'locked' | 'group'>;

const base = ({ id, x, y, locked, group }: Base) => ({
  id: id(),
  // Loose is what everything is anyway.
  ...present({ x: x(), y: y(), locked: locked() || undefined, group: group()?.name() }),
});

/** An emptied field says nothing, as one never filled in does. */
const about = ({ name, description }: ModelBy['knob' | 'slider' | 'switch' | 'button' | 'jack']) =>
  present({ name: name() || undefined, description: description() || undefined });

/** What a knob and a slider both have. */
type Ranged = ModelBy['knob'] | ModelBy['slider'];

const range = (model: Ranged) => {
  const { min, max, default: initial, curve, size, format, color, cap, ...rest } = model;

  return {
    ...base(rest),
    ...about(model),
    min: min(),
    max: max(),
    default: initial(),
    ...present({
      curve: curve(),
      size: size(),
      format: format() || undefined,
      color: color(),
      cap: cap(),
    }),
  };
};

/** How the spec of each kind of control is read back from its model. */
const readers: { readonly [K in Kind]: (model: ModelBy[K]) => Control } = {
  knob: (model) => ({
    kind: 'knob',
    ...range(model),
    ...present({ style: model.style() || undefined }),
  }),
  slider: (model) => ({
    kind: 'slider',
    ...range(model),
    ...present({ lamp: model.lamp() || undefined, style: model.style() || undefined }),
  }),
  switch: (model) => ({
    kind: 'switch',
    ...base(model),
    ...about(model),
    options: model.options(),
    ...present({
      appearance: model.appearance() || undefined,
      style: model.style() || undefined,
      size: model.size(),
      color: model.color(),
      cap: model.cap(),
      labels: model.labels(),
      default: model.default() || undefined,
    }),
  }),
  button: (model) => ({
    kind: 'button',
    ...base(model),
    ...about(model),
    ...present({
      mode: model.mode(),
      lamp: model.lamp() || undefined,
      shape: model.shape() || undefined,
      size: model.size(),
      color: model.color(),
      cap: model.cap(),
      default: model.default(),
    }),
  }),
  jack: (model) => ({
    kind: 'jack',
    ...base(model),
    ...about(model),
    dir: model.dir(),
    ...present({
      gate: model.gate(),
      color: model.color(),
      style: model.style() || undefined,
      normal: model.normal()?.id(),
    }),
  }),
  led: (model) => ({
    kind: 'led',
    ...base(model),
    ...present({
      behind: model.behind()?.id(),
      essential: model.essential() || undefined,
      behaviour: model.behaviour(),
      negative: model.negative() || undefined,
      threshold: model.threshold(),
      color: model.color(),
      size: model.size(),
      // Left out where it is what an LED is anyway.
      rounding: model.rounding() === FULLY_ROUND ? undefined : model.rounding(),
    }),
  }),
  meter: (model) => ({
    kind: 'meter',
    ...base(model),
    ...present({
      essential: model.essential() || undefined,
      style: model.style(),
      color: model.color(),
    }),
  }),
  display: (model) => ({
    kind: 'display',
    ...base(model),
    ...present({
      size: model.size(),
      height: model.height(),
      style: model.style() || undefined,
      color: model.color(),
    }),
  }),
  decal: (model) => ({
    kind: 'decal',
    ...base(model),
    shape: model.shape(),
    ...present({
      size: model.size(),
      height: model.height(),
      // Sharp is what a decal is anyway.
      rounding: model.rounding() || undefined,
      turn: model.turn(),
      color: model.color(),
      blend: model.blend(),
      sticker: model.sticker() || undefined,
    }),
  }),
  image: (model) => ({
    kind: 'image',
    ...base(model),
    source: model.source(),
    ...present({
      size: model.size(),
      turn: model.turn(),
      blend: model.blend(),
      sticker: model.sticker() || undefined,
    }),
  }),
  line: (model) => ({
    kind: 'line',
    ...base(model),
    d: model.d(),
    ...present({
      width: model.width(),
      dashed: model.dashed() || undefined,
      dotted: model.dotted() || undefined,
      filled: model.filled() || undefined,
      color: model.color(),
    }),
  }),
  socket: (model) => ({
    kind: 'socket',
    ...base(model),
    type: model.type(),
    ...present({ turn: model.turn(), color: model.color() }),
  }),
  label: (model) => ({
    kind: 'label',
    ...base(model),
    text: model.text(),
    ...present({
      size: model.size(),
      turn: model.turn(),
      color: model.color(),
      // Unticked is the same as never ticked.
      plate: model.plate() || undefined,
      style: model.style() || undefined,
    }),
  }),
};

export const controlSpec = <K extends Kind>(model: ModelBy[K] & { kind: K }) =>
  readers[model.kind](model);
