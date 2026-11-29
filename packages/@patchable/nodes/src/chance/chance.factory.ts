import { dejaVu } from '../instance/deja-vu.js';
import { processorNode } from '../instance/processor-node.factory.js';
import { processorSource } from '../instance/processor-source.js';
import { chance } from './chance.manifest.js';

const NAME = 'patchable-chance';
const { length, deja, looped } = chance.inputs;

const source = processorSource({
  name: NAME,
  parameters: { length: length.default, deja: deja.default, looped: looped.default },
  start: `
    ${dejaVu}
    this.streams = [dejaVu(), dejaVu(), dejaVu(), dejaVu()];
    this.values = [0, 0, 0, 0];
    this.high = [false, false, false];
    // How long since what leads last pulsed.
    this.still = Infinity;
  `,
  block: `
    const [[clock], [lead], [reset]] = inputs;
    const rose = (which, gate, i) => {
      const up = gate !== undefined && gate[i] > 0.5;
      const was = this.high[which];
      this.high[which] = up;
      return up && !was;
    };

    for (let i = 0; i < outputs[0][0].length; i += 1) {
      if (rose(2, reset, i)) this.streams.forEach((stream) => (stream.at = -1));
      const led = rose(1, lead, i);
      this.still = led ? 0 : this.still + 1;
      const ticked = rose(0, clock, i);

      if (this.still < 2 * sampleRate ? led : ticked) {
        this.values = this.streams.map((stream) => stream.draw(
          parameters.deja[0], parameters.length[0], parameters.looped[0] > 0.5));
      }
      for (let which = 0; which < 4; which += 1) outputs[which][0][i] = this.values[which];
    }
  `,
});

export const createChance = processorNode({ name: NAME, source, manifest: chance });
