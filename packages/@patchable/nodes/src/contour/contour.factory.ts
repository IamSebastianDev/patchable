import { processorNode } from '../instance/processor-node.factory.js';
import { processorSource } from '../instance/processor-source.js';
import { contour } from './contour.manifest.js';

const NAME = 'patchable-contour';
const { attack, decay, sustain, release, shape } = contour.inputs;

/*
 * A stage runs from wherever the level is as it begins, so that striking it again
 * never jumps. Stages are numbered 1 to 4: attack, decay, sustain, release.
 */
const source = processorSource({
  name: NAME,
  parameters: {
    attack: attack.default,
    decay: decay.default,
    sustain: sustain.default,
    release: release.default,
    shape: shape.default,
    mode: 0,
  },
  start: `
    this.stage = 0;
    this.level = 0;
    this.from = 0;
    this.done_ = 0;
    this.high = false;
    this.pulse = 0;

    this.enter = (stage) => {
      this.stage = stage;
      this.from = this.level;
      this.done_ = 0;
      if (stage > 0) this.pulse = Math.round(sampleRate * 0.005);
    };
  `,
  block: `
    const [gateIn, attackCv, decayCv, sustainCv, releaseCv] = inputs.map((port) => port[0]);
    const knob = (name) => parameters[name][0];
    // A CV of 1 is the whole way from the shortest time to the longest.
    const time = (name, cv) =>
      Math.min(20, Math.max(0.0004, knob(name) * Math.pow(10 / 0.003, cv)));
    const trig = knob('mode') === 1;
    const bend = knob('shape');
    // Quick at first and slow to arrive, as much as it is bent.
    const ease = (p) => p + bend * (1 - Math.pow(1 - p, 3) - p);

    for (let i = 0; i < 128; i += 1) {
      const up = (gateIn?.[i] ?? 0) > 0.5;
      if (up && !this.high) this.enter(1);
      this.high = up;
      const held = Math.min(1, Math.max(0, knob('sustain') + (sustainCv?.[i] ?? 0)));

      if (this.stage === 1) {
        if (!up && !trig) this.enter(4);
        else {
          this.done_ += 1 / (time('attack', attackCv?.[i] ?? 0) * sampleRate);
          this.level = this.from + (1 - this.from) * ease(Math.min(1, this.done_));
          if (this.done_ >= 1) this.enter(!up ? 4 : held >= 0.999 ? 3 : 2);
        }
      } else if (this.stage === 2) {
        if (!up) this.enter(4);
        else {
          this.done_ += 1 / (time('decay', decayCv?.[i] ?? 0) * sampleRate);
          this.level = this.from + (held - this.from) * ease(Math.min(1, this.done_));
          // With no sustain there is no stage to hold it in.
          if (this.done_ >= 1) this.enter(held <= 0.001 ? 0 : 3);
        }
      } else if (this.stage === 3) {
        this.level = held;
        if (!up) this.enter(4);
      } else if (this.stage === 4) {
        this.done_ += 1 / (time('release', releaseCv?.[i] ?? 0) * sampleRate);
        this.level = this.from * (1 - ease(Math.min(1, this.done_)));
        if (this.done_ >= 1) this.enter(0);
      }

      outputs[0][0][i] = this.level;
      outputs[1][0][i] = this.pulse > 0 ? 1 : 0;
      this.pulse -= 1;
      for (let stage = 1; stage <= 4; stage += 1) {
        outputs[1 + stage][0][i] = this.stage === stage ? 1 : 0;
      }
    }
  `,
});

export const createContour = processorNode({ name: NAME, source, manifest: contour });
