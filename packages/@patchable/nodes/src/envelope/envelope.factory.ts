import { processorNode } from '../instance/processor-node.factory.js';
import { processorSource } from '../instance/processor-source.js';
import { envelope } from './envelope.manifest.js';

const NAME = 'patchable-envelope';
const { attack, decay, sustain, release } = envelope.inputs;

/*
 * The envelope has to follow its gate sample by sample. The attack is a straight
 * line; decay and release close in on their target, all but arriving after their
 * time.
 */
const source = processorSource({
  name: NAME,
  parameters: {
    attack: attack.default,
    decay: decay.default,
    sustain: sustain.default,
    release: release.default,
  },
  start: `
    this.level = 0;
    this.high = false;
    this.rising = false;
  `,
  block: `
    const [[gate]] = inputs;
    const [[out]] = outputs;
    const rise = 1 / (parameters.attack[0] * sampleRate);
    const fall = 1 - Math.exp(-4.6 / (parameters.decay[0] * sampleRate));
    const fade = 1 - Math.exp(-4.6 / (parameters.release[0] * sampleRate));
    const hold = parameters.sustain[0];

    for (let i = 0; i < out.length; i += 1) {
      const on = gate !== undefined && gate[i] > 0.5;
      if (on && !this.high) this.rising = true;
      this.high = on;

      if (!on) {
        this.rising = false;
        this.level -= this.level * fade;
      } else if (this.rising) {
        this.level = Math.min(1, this.level + rise);
        this.rising = this.level < 1;
      } else {
        this.level += (hold - this.level) * fall;
      }

      out[i] = this.level;
    }
  `,
});

export const createEnvelope = processorNode({ name: NAME, source, manifest: envelope });
