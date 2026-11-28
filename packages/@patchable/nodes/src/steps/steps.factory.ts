import { processorNode } from '../instance/processor-node.factory.js';
import { processorSource } from '../instance/processor-source.js';
import { steps } from './steps.manifest.js';

const NAME = 'patchable-steps';

const source = processorSource({
  name: NAME,
  parameters: { from: steps.inputs.from.default, step1: 0, step2: 0, step3: 0, step4: 0 },
  block: `
    const [[position], [pulse], ...mutes] = inputs;
    const [[cv], [out], ...lamps] = outputs;
    const first = Math.round(parameters.from[0]) - 1;
    // Settings hold for a block, so each pitch is worked out once for it.
    const pitches = ['step1', 'step2', 'step3', 'step4']
      .map((name) => Math.round(parameters[name][0]) / 12);

    for (let i = 0; i < cv.length; i += 1) {
      const here = position === undefined ? -1 : Math.round(position[i]) - first;
      const inside = here >= 0 && here < 4;
      const mute = inside ? mutes[here][0] : undefined;
      const sounding = mute === undefined || mute[i] > 0.5;

      cv[i] = inside ? pitches[here] : 0;
      out[i] = inside && sounding && pulse !== undefined && pulse[i] > 0.5 ? 1 : 0;
      for (let lamp = 0; lamp < 4; lamp += 1) lamps[lamp][0][i] = lamp === here ? 1 : 0;
    }
  `,
});

export const createSteps = processorNode({ name: NAME, source, manifest: steps });
