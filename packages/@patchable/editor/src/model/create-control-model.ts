import { grain } from '@grainular/grains';
import type { Control } from '@patchable/spec';
import type { CreateGrain } from '../history/create-grain.js';
import type { ControlModel } from './control-model.js';
import { FULLY_ROUND } from './fully-round.js';
import type { GroupModel } from './group-model.js';

type Kind = Control['kind'];
type SpecOf = { [K in Kind]: Extract<Control, { kind: K }> };
type SpecFor<K extends Kind> = SpecOf[K] & { kind: K };

const base = ({ id, x, y, locked }: Control, create: CreateGrain) => ({
  id: create(id),
  x: create(x),
  y: create(y),
  locked: create(locked),
  // Joined once every part exists, as one group is shared by several.
  group: create<GroupModel | undefined>(undefined),
});

type About = { readonly name?: string | undefined; readonly description?: string | undefined };

const about = ({ name, description }: About, create: CreateGrain) => ({
  name: create(name),
  description: create(description),
});

type Ranged<K> = {
  readonly kind: K;
  readonly spec: SpecOf['knob' | 'slider'];
  readonly create: CreateGrain;
};

const range = <K extends 'knob' | 'slider'>({ kind, spec, create }: Ranged<K>) => ({
  kind,
  ...base(spec, create),
  ...about(spec, create),
  min: create(spec.min),
  max: create(spec.max),
  default: create(spec.default),
  curve: create(spec.curve),
  size: create(spec.size),
  color: create(spec.color),
  cap: create(spec.cap),
  format: create(spec.format),
});

/** How the model of each kind of control is built from its spec. */
const builders: {
  readonly [K in Control['kind']]: (spec: SpecOf[K], create: CreateGrain) => ControlModel;
} = {
  knob: (spec, create) => ({
    ...range({ kind: 'knob', spec, create }),
    style: create(spec.kind === 'knob' ? spec.style : undefined),
  }),
  slider: (spec, create) => ({
    ...range({ kind: 'slider', spec, create }),
    lamp: create(spec.kind === 'slider' ? spec.lamp : undefined),
    style: create(spec.kind === 'slider' ? spec.style : undefined),
  }),
  switch: (spec, create) => ({
    kind: 'switch',
    ...base(spec, create),
    ...about(spec, create),
    options: create(spec.options),
    appearance: create(spec.appearance),
    style: create(spec.style),
    size: create(spec.size),
    color: create(spec.color),
    cap: create(spec.cap),
    labels: create(spec.labels),
    default: create(spec.default),
  }),
  button: (spec, create) => ({
    kind: 'button',
    ...base(spec, create),
    ...about(spec, create),
    mode: create(spec.mode),
    lamp: create(spec.lamp),
    shape: create(spec.shape),
    size: create(spec.size),
    color: create(spec.color),
    cap: create(spec.cap),
    default: create(spec.default),
  }),
  jack: (spec, create) => ({
    kind: 'jack',
    ...base(spec, create),
    ...about(spec, create),
    dir: create(spec.dir),
    gate: create(spec.gate),
    color: create(spec.color),
    style: create(spec.style),
    // Filled in once every control exists, as it points at one of them.
    normal: create<ControlModel | undefined>(undefined),
  }),
  led: (spec, create) => ({
    kind: 'led',
    ...base(spec, create),
    essential: create(spec.essential),
    behaviour: create(spec.behaviour),
    // Filled in once every control exists, as it points at one of them.
    behind: create<ControlModel | undefined>(undefined),
    negative: create(spec.negative),
    threshold: create(spec.threshold),
    color: create(spec.color),
    size: create(spec.size),
    rounding: create<number | undefined>(spec.rounding ?? FULLY_ROUND),
  }),
  meter: (spec, create) => ({
    kind: 'meter',
    ...base(spec, create),
    essential: create(spec.essential),
    style: create(spec.style),
    color: create(spec.color),
  }),
  display: (spec, create) => ({
    kind: 'display',
    ...base(spec, create),
    size: create(spec.size),
    height: create(spec.height),
    style: create(spec.style),
    color: create(spec.color),
  }),
  decal: (spec, create) => ({
    kind: 'decal',
    ...base(spec, create),
    shape: create(spec.shape),
    size: create(spec.size),
    height: create(spec.height),
    rounding: create<number | undefined>(spec.rounding ?? 0),
    turn: create(spec.turn),
    color: create(spec.color),
    blend: create(spec.blend),
    sticker: create(spec.sticker),
  }),
  image: (spec, create) => ({
    kind: 'image',
    ...base(spec, create),
    source: create(spec.source),
    size: create(spec.size),
    turn: create(spec.turn),
    blend: create(spec.blend),
    sticker: create(spec.sticker),
  }),
  line: (spec, create) => ({
    kind: 'line',
    ...base(spec, create),
    d: create(spec.d),
    width: create(spec.width),
    dashed: create(spec.dashed),
    dotted: create(spec.dotted),
    filled: create(spec.filled),
    color: create(spec.color),
  }),
  socket: (spec, create) => ({
    kind: 'socket',
    ...base(spec, create),
    type: create(spec.type),
    turn: create(spec.turn),
    color: create(spec.color),
  }),
  label: (spec, create) => ({
    kind: 'label',
    ...base(spec, create),
    text: create(spec.text),
    size: create(spec.size),
    turn: create(spec.turn),
    color: create(spec.color),
    plate: create(spec.plate),
    style: create(spec.style),
  }),
};

export const createControlModel = <K extends Kind>(spec: SpecFor<K>, create: CreateGrain = grain) =>
  builders[spec.kind](spec, create);
