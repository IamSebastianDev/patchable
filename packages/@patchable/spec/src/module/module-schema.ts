import * as v from 'valibot';
import { ControlSchema } from '../control/control-schema.js';
import { colors } from '../look/colors.js';
import { finishes } from '../look/finishes.js';
import { moduleCategories } from './module-categories.js';
import { moduleHeights } from './module-heights.js';
import { NodeSchema } from '../node/node-schema.js';
import { NumberSchema } from '../shared/number-schema.js';
import { WireSchema } from '../wire/wire-schema.js';

export const ModuleSpecSchema = v.strictObject({
  // A stable identity, independent of how the module is displayed.
  id: v.pipe(v.string(), v.regex(/\S/, 'Enter a module ID.')),
  name: v.pipe(v.string(), v.minLength(1)),
  label: v.optional(v.string()),
  description: v.optional(v.string()),
  manual: v.optional(v.string()),
  category: v.optional(v.picklist(moduleCategories)),
  // Other words it is to be found by, such as `vca`.
  tags: v.optional(v.array(v.string())),
  // Whose it is: a maker, a person or a line of modules.
  creator: v.pipe(v.string(), v.regex(/\S/, 'Enter a creator.')),
  // Panel width in horizontal pitch units.
  hp: v.optional(v.pipe(NumberSchema, v.integer(), v.minValue(1))),

  height: v.optional(v.picklist(moduleHeights)),

  // Its looks. Left out, it is up to whoever draws it.
  color: v.optional(v.picklist(colors)),
  finish: v.optional(v.picklist(finishes)),

  // The module itself: its panel, its logic, and what connects them.
  controls: v.array(ControlSchema),
  nodes: v.array(NodeSchema),
  wires: v.array(WireSchema),
});

export type ModuleSpec = v.InferOutput<typeof ModuleSpecSchema>;
