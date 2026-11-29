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
    this.levels = LEVELS;
    this.high = false;
    this.level = 0;
    this.struck = false;
    this.low = [0, 0];
    this.voice = {
      phases: new Float64Array(4),
      memory: 0,
      // How far a drum is into its hit, and its drop in pitch.
      hit: 0,
      snap: 0,
      // Whether a note begins with this sample, and whether it sounds without end.
      strikes: false,
      drones: false,
      // What the string and the noise keep.
      write: 0,
      burst: 0,
      soft: 0,
      clock: 0,
      held: 0,
      low: 0,
      band: 0,
      // Moves a phase on and says where it is.
      turn(index, step) {
        this.phases[index] = (this.phases[index] + step) % 1;
        return this.phases[index];
      },
    };
  `,
  block: `
    const [[pitch], [trigger], [drone], [harmonicsCv], [timbreCv], [morphCv], [modelCv]] = inputs;
    const [[out], [aux]] = outputs;
    const count = this.models.length;
    const picked = Math.round(parameters.model[0] + (modelCv?.[0] ?? 0));
    const model = ((picked % count) + count) % count;
    const make = this.models[model] ?? this.models[0];
    const raise = this.levels[model] ?? 1;
    const within = (value, cv, i) =>
      Math.max(0, Math.min(1, value + (cv === undefined ? 0 : cv[i])));
    const fade = Math.exp(-1 / (parameters.decay[0] / 4 * sampleRate));

    for (let i = 0; i < out.length; i += 1) {
      const on = trigger !== undefined && trigger[i] > 0.5;
      this.voice.strikes = on && !this.high;
      if (this.voice.strikes) this.struck = true;
      this.high = on;
      const drones = drone !== undefined && drone[i] > 0.5;
      this.voice.drones = drones;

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
        const raised = Math.max(-1, Math.min(1, raise * sounds[side]));
        this.low[side] += open * (raised - this.low[side]);
        (side === 0 ? out : aux)[i] = loud < 0.0005 ? 0 : 0.7 * loud * this.low[side];
      }
    }
  `.replace('BASE_HZ', String(BASE)),
});

export const createMacro = processorNode({ name: NAME, source, manifest: macro });
