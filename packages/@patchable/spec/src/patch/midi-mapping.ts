import * as v from 'valibot';

const whole = (min: number, max: number) =>
  v.pipe(v.number(), v.integer(), v.minValue(min), v.maxValue(max));

/** The MIDI control change a knob follows. Devices are known by name. */
export const MidiMappingSchema = v.object({
  device: v.string(),
  channel: whole(1, 16),
  // 120 and above are messages about the channel rather than controls.
  cc: whole(0, 119),
});

export type MidiMapping = v.InferOutput<typeof MidiMappingSchema>;
