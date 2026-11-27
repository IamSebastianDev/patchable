import * as v from 'valibot';
import { ControlSchema } from '../control/control-schema.js';
import { NodeSchema } from '../node/node-schema.js';
import { NumberSchema } from '../shared/number-schema.js';
import { WireSchema } from '../wire/wire-schema.js';

export const ModuleSpecSchema = v.strictObject({
  name: v.pipe(v.string(), v.minLength(1)),
  title: v.optional(v.string()),
  description: v.optional(v.string()),
  category: v.optional(v.string()),
  // Panel width in horizontal pitch units.
  hp: v.optional(v.pipe(NumberSchema, v.integer(), v.minValue(1))),

  // The module itself: its panel, its logic, and what connects them.
  controls: v.array(ControlSchema),
  nodes: v.array(NodeSchema),
  wires: v.array(WireSchema),
});

export type ModuleSpec = v.InferOutput<typeof ModuleSpecSchema>;
