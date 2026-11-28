import { processorNode } from '../instance/processor-node.factory.js';
import { processorSource } from '../instance/processor-source.js';
import { macroModels } from './macro-models.js';
import { macro } from './macro.manifest.js';

const NAME = 'patchable-macro';
/** C3, where a tune of 0 and no voltage leaves it. */
const BASE = 130.81;

const { tune, harmonics, timbre, morph, decay } = macro.inputs;

const source = processorSource({
  name: NAME,
  parameters: {
    model: 0,
    tune: tune.default,
    harmonics: harmonics.default,
    timbre: timbre.default,
    morph: morph.default,
    decay: decay.default,
  },
  start: `
    ${macroModels}
    this.models = MODELS;
    this.high = false;
    this.level = 0;
    this.struck = false;
    this.low = [0, 0];
    this.voice = {
      phases: new Float64Array(4),
      memory: 0,
      // Moves a phase on and says where it is.
      turn(index, step) {
        this.phases[index] = (this.phases[index] + step) % 1;
        return this.phases[index];
      },
    };
  `,
  block: `
    const [[pitch], [trigger], [drone], [harmonicsCv], [timbreCv], [morphCv]] = inputs;
    const [[out], [aux]] = outputs;
    const make = this.models[Math.round(parameters.model[0])] ?? this.models[0];
    const within = (value, cv, i) =>
      Math.max(0, Math.min(1, value + (cv === undefined ? 0 : cv[i])));
    const fade = Math.exp(-1 / (parameters.decay[0] / 4 * sampleRate));

    for (let i = 0; i < out.length; i += 1) {
      const strikes = trigger !== undefined && trigger[i] > 0.5;
      if (strikes && !this.high) this.struck = true;
      this.high = strikes;
      const drones = drone !== undefined && drone[i] > 0.5;

      // A struck note swells over a couple of milliseconds, not to click.
      if (this.struck) {
        this.level = Math.min(1, this.level + 1 / (0.002 * sampleRate));
        if (this.level === 1) this.struck = false;
      } else {
        this.level *= fade;
      }
      const loud = drones ? 1 : this.level;

      const hertz = BASE_HZ * Math.pow(2, parameters.tune[0] / 12 + (pitch === undefined ? 0 : pitch[i]));
      const step = Math.max(0, Math.min(0.24, hertz / sampleRate));
      const sounds = make(
        this.voice,
        step,
        within(parameters.harmonics[0], harmonicsCv, i),
        within(parameters.timbre[0], timbreCv, i),
        within(parameters.morph[0], morphCv, i),
      );

      // A struck note loses its brightness as it dies away, as a plucked thing does.
      const open = drones ? 1 : Math.min(1, 0.03 + loud * loud);
      for (let side = 0; side < 2; side += 1) {
        this.low[side] += open * (sounds[side] - this.low[side]);
        (side === 0 ? out : aux)[i] = loud < 0.0005 ? 0 : 0.7 * loud * this.low[side];
      }
    }
  `.replace('BASE_HZ', String(BASE)),
});

export const createMacro = processorNode({ name: NAME, source, manifest: macro });
