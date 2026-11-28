import * as v from 'valibot';
import { ControlSchema } from '../control/control-schema.js';
import { colors } from '../look/colors.js';
import { finishes } from '../look/finishes.js';
import { NodeSchema } from '../node/node-schema.js';
import { NumberSchema } from '../shared/number-schema.js';
import { WireSchema } from '../wire/wire-schema.js';

export const ModuleSpecSchema = v.strictObject({
  name: v.pipe(v.string(), v.minLength(1)),
  label: v.optional(v.string()),
  description: v.optional(v.string()),
  category: v.optional(v.string()),
  // Panel width in horizontal pitch units.
  hp: v.optional(v.pipe(NumberSchema, v.integer(), v.minValue(1))),

  // Its looks. Left out, it is up to whoever draws it.
  color: v.optional(v.picklist(colors)),
  finish: v.optional(v.picklist(finishes)),
  // What its lamps and rings shine in, where not in the light of its colour.
  light: v.optional(v.picklist(colors)),

  // The module itself: its panel, its logic, and what connects them.
  controls: v.array(ControlSchema),
  nodes: v.array(NodeSchema),
  wires: v.array(WireSchema),
});

export type ModuleSpec = v.InferOutput<typeof ModuleSpecSchema>;
