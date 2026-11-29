import { processorNode } from '../instance/processor-node.factory.js';
import { processorSource } from '../instance/processor-source.js';
import { terrace } from './terrace.manifest.js';

const NAME = 'patchable-terrace';
const { steps, scale, lean } = terrace.inputs;

/* Each scale as how much each of its notes weighs: the lightest are lost first. */
const source = processorSource({
  name: NAME,
  parameters: { steps: steps.default, scale: scale.default, lean: lean.default },
  start: `
    this.scales = [
      { 0: 1, 2: 0.3, 4: 0.7, 5: 0.4, 7: 0.9, 9: 0.5, 11: 0.2 },
      { 0: 1, 2: 0.3, 3: 0.7, 5: 0.4, 7: 0.9, 8: 0.2, 10: 0.5 },
      { 0: 1, 2: 0.4, 4: 0.6, 7: 0.9, 9: 0.3 },
      { 0: 1, 1: 0.5, 3: 0.4, 7: 0.9, 8: 0.6 },
      { 0: 1, 1: 0.6, 4: 0.7, 5: 0.3, 7: 0.9, 8: 0.5, 11: 0.4 },
      { 0: 1, 1: 0.7, 4: 0.4, 6: 0.5, 7: 0.9, 8: 0.3, 11: 0.6 },
    ].map((weights) => Object.entries(weights).map(([note, weight]) => [Number(note), weight]));
    this.from = 0;
    this.to = 0;
    this.value = 0;
    this.since = 0;
    this.apart = sampleRate / 2;
  `,
  block: `
    const [[input]] = inputs;
    const [[out]] = outputs;
    const set = 0.5 + (parameters.steps[0] - 0.5) * parameters.lean[0];
    // How much of the lightest notes is gone.
    const gone = (set - 0.5) * 2;
    const notes = this.scales[Math.round(parameters.scale[0])]
      .filter(([, weight]) => weight >= gone * 0.999);
    const glide = Math.max(0, 0.5 - set) * 2;

    const snapped = (volts) => {
      const pitch = volts * 12;
      const octave = Math.floor(pitch / 12);
      let best = 0;
      for (let at = -1; at <= 1; at += 1) {
        for (const [note] of notes) {
          const near = (octave + at) * 12 + note;
          if (Math.abs(near - pitch) < Math.abs(best - pitch)) best = near;
        }
      }
      return best / 12;
    };

    for (let i = 0; i < out.length; i += 1) {
      const heard = input?.[i] ?? 0;
      this.since += 1;
      if (Math.abs(heard - this.to) > 0.001) {
        this.apart = Math.max(32, this.since);
        this.since = 0;
        this.from = this.value;
        this.to = heard;
      }

      if (set > 0.51) {
        this.value = snapped(this.to);
      } else if (glide < 0.02) {
        this.value = this.to;
      } else {
        // As long a part of the time between values as it is turned down, rounding
        // off towards the bottom.
        const along = Math.min(1, this.since / (this.apart * Math.min(1, glide * 1.4)));
        const curved = Math.max(0, glide - 0.7) / 0.3;
        const eased = along + (0.5 - 0.5 * Math.cos(Math.PI * along) - along) * curved;
        this.value = this.from + (this.to - this.from) * eased;
      }
      out[i] = this.value;
    }
  `,
});

export const createTerrace = processorNode({ name: NAME, source, manifest: terrace });
