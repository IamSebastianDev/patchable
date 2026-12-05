import * as v from 'valibot';
import { caseStyles } from './case-styles.js';
import { colors } from '../look/colors.js';
import { screwHeads } from './screw-heads.js';
import { MidiMappingSchema } from './midi-mapping.js';

const plug = v.object({ module: v.string(), jack: v.string() });
const place = v.object({ row: v.number(), x: v.number() });
const color = v.optional(v.picklist(colors));
const opacity = v.optional(v.pipe(v.number(), v.minValue(0.1), v.maxValue(1)));

/** A saved rack names module sources rather than carrying their definitions. */
export const KeptRackSchema = v.object({
  screws: v.picklist(screwHeads),
  caseStyle: v.optional(v.picklist(caseStyles)),
  modules: v.array(
    v.object({
      id: v.string(),
      source: v.string(),
      values: v.record(v.string(), v.number()),
      choices: v.optional(v.record(v.string(), v.string())),
      at: v.optional(place),
      // By knob id.
      mappings: v.optional(v.record(v.string(), MidiMappingSchema)),
    }),
  ),
  cables: v.array(v.object({ from: plug, to: plug, color, opacity })),
  size: v.optional(
    v.object({ hp: v.number(), rows: v.number(), utility: v.optional(v.array(v.number())) }),
  ),
  cableColor: color,
  cableOpacity: opacity,
  // Earlier racks recorded only one supply.
  wired: v.optional(v.union([v.array(v.string()), v.record(v.string(), v.array(v.string()))])),
  autowire: v.optional(v.boolean()),
});

export type KeptRack = v.InferOutput<typeof KeptRackSchema>;
