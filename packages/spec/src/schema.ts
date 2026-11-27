import * as v from 'valibot';

/** Id of a control or node. */
const Id = v.pipe(v.string(), v.regex(/^[a-z][a-z0-9_]*$/));

/** `controlId` or `nodeId.portName`. Port names follow Web Audio, e.g. `Q` or `delayTime`. */
const Endpoint = v.pipe(v.string(), v.regex(/^[a-z][a-z0-9_]*(\.[A-Za-z][A-Za-z0-9_]*)?$/));

const Num = v.pipe(v.number(), v.finite());

const controlBase = {
  id: Id,
  label: v.optional(v.string()),
  x: v.optional(Num),
  y: v.optional(Num),
};

const rangeControl = {
  ...controlBase,
  min: Num,
  max: Num,
  curve: v.optional(v.picklist(['linear', 'exp', 'square'])),
  /** In real units, like `min` and `max`. */
  default: Num,
};

export const ControlSchema = v.variant('kind', [
  v.strictObject({ kind: v.literal('knob'), ...rangeControl }),
  v.strictObject({ kind: v.literal('slider'), ...rangeControl }),
  v.strictObject({
    kind: v.literal('switch'),
    ...controlBase,
    options: v.pipe(v.array(v.string()), v.minLength(2)),
    /** Panel text per option, when it differs from the value. */
    labels: v.optional(v.array(v.string())),
    default: v.optional(v.string()),
  }),
  v.strictObject({
    kind: v.literal('button'),
    ...controlBase,
    mode: v.optional(v.picklist(['momentary', 'toggle'])),
    default: v.optional(v.boolean()),
  }),
  v.strictObject({
    kind: v.literal('jack'),
    ...controlBase,
    dir: v.picklist(['in', 'out']),
    /** Hint that the jack carries a gate. Does not restrict patching. */
    gate: v.optional(v.boolean()),
  }),
  v.strictObject({ kind: v.literal('led'), ...controlBase }),
  v.strictObject({ kind: v.literal('scope'), ...controlBase }),
]);

export const NodeSchema = v.strictObject({
  id: Id,
  type: v.pipe(v.string(), v.minLength(1)),
  /** Starting values for `param`, `value` and `enum` inputs. */
  params: v.optional(v.record(v.string(), v.union([Num, v.string()]))),
  x: v.optional(Num),
  y: v.optional(Num),
});

export const WireSchema = v.strictTuple([Endpoint, Endpoint]);

export const ModuleSpecSchema = v.strictObject({
  name: v.pipe(v.string(), v.minLength(1)),
  title: v.optional(v.string()),
  description: v.optional(v.string()),
  category: v.optional(v.string()),
  /** Panel width in horizontal pitch units. */
  hp: v.optional(v.pipe(Num, v.integer(), v.minValue(1))),
  controls: v.array(ControlSchema),
  nodes: v.array(NodeSchema),
  wires: v.array(WireSchema),
});

export type Control = v.InferOutput<typeof ControlSchema>;
export type ModuleNode = v.InferOutput<typeof NodeSchema>;
export type Wire = v.InferOutput<typeof WireSchema>;
export type ModuleSpec = v.InferOutput<typeof ModuleSpecSchema>;
