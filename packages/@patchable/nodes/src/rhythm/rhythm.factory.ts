import { dejaVu } from '../instance/deja-vu.js';
import { processorNode } from '../instance/processor-node.factory.js';
import { processorSource } from '../instance/processor-source.js';
import { rhythm } from './rhythm.manifest.js';

const NAME = 'patchable-rhythm';

const parameters = Object.fromEntries(
  Object.entries(rhythm.inputs).flatMap(([name, port]) =>
    port.type === 'value' ? [[name, port.default]] : [],
  ),
);

/*
 * Beats lie on a grid, which jitter moves each one off, so that however far they
 * stray the tempo is kept. A beat is a pulse half as long as the grid is wide.
 */
const source = processorSource({
  name: NAME,
  parameters,
  start: `
    ${dejaVu}
    this.thrown = dejaVu();
    this.high = [false, false];
    // Samples since the last point of the grid, and how far this beat strays.
    this.since = Infinity;
    this.late = 0;
    this.waiting = true;
    // What a clock from outside says: how long since it pulsed, and how far apart.
    this.outside = Infinity;
    this.apart = sampleRate / 2;
    this.edges = 0;
    this.age = Infinity;
    this.long = sampleRate / 2;
    this.gates = [0, 0];
    this.phases = [0, 0];
    this.ratio = 1;
    this.beat = -1;
    // Where a kick and a snare are likely to be, over sixteen beats.
    this.kick = [1, 0, 0.2, 0.1, 0.3, 0, 0.4, 0.1, 0.9, 0.1, 0.2, 0.1, 0.3, 0.1, 0.5, 0.2];
    this.snare = [0, 0.1, 0.1, 0, 1, 0, 0.1, 0.2, 0, 0.2, 0.1, 0.1, 1, 0.1, 0.2, 0.4];
  `,
  block: `
    const [[clock], [reset], [pitch]] = inputs;
    const [[t1], [t2], [t3]] = outputs;
    const knob = (name) => parameters[name][0];
    const times = [1, 4, 0.25][Math.round(knob('range'))];
    const jitter = knob('jitter');
    const bias = knob('bias');
    const model = Math.round(knob('model'));
    const ratios = [0.25, 1 / 3, 0.5, 2 / 3, 1, 1.5, 2, 3, 4];
    const rose = (which, gate, i) => {
      const up = gate !== undefined && gate[i] > 0.5;
      const was = this.high[which];
      this.high[which] = up;
      return up && !was;
    };

    for (let i = 0; i < t2.length; i += 1) {
      if (rose(1, reset, i)) {
        this.beat = -1;
        this.thrown.at = -1;
      }
      const pulsed = rose(0, clock, i);
      this.outside += 1;
      if (pulsed) {
        if (this.outside < 4 * sampleRate) this.apart = this.outside;
        this.outside = 0;
        this.edges += 1;
      }
      const led = this.outside < 4 * sampleRate;
      const bpm = knob('rate') * Math.pow(2, pitch?.[i] ?? 0) * times;
      const grid = led ? this.apart / times : Math.max(16, (60 * sampleRate) / Math.max(1, bpm));

      // A point of the grid: its own count, or what comes in, divided or filled in.
      this.since += 1;
      const point = led
        ? (times < 1 ? pulsed && this.edges % 4 === 1 : pulsed || (times > 1 && this.since >= grid))
        : this.since >= grid;
      if (point) {
        this.since = 0;
        this.waiting = true;
        this.late = Math.random() * jitter * jitter * grid * 0.9;
        // A beat that strayed far may still be sounding: it is cut short, and a gap
        // left, so that each beat is heard to begin.
        if (this.age < this.long / 2) {
          this.age = this.long;
          this.late = Math.max(this.late, 48);
        }
      }

      if (this.waiting && this.since >= this.late) {
        this.waiting = false;
        this.beat += 1;
        this.age = 0;
        this.long = grid;
        const u = this.thrown.draw(knob('deja'), knob('length'), knob('looped') > 0.5);

        if (model === 0) {
          this.gates = u < bias ? [0, 1] : [1, 0];
        } else if (model === 1) {
          if (this.beat % 4 === 0) {
            const at = Math.round((u - 0.5) * 6 + bias * (ratios.length - 1));
            this.ratio = ratios[Math.max(0, Math.min(ratios.length - 1, at))];
            this.phases = [0, 0];
          }
        } else {
          const step = this.beat % 16;
          this.gates = [
            u < this.kick[step] * Math.min(1, 2 - bias * 2) ? 1 : 0,
            u > 1 - this.snare[step] * Math.min(1, bias * 2) ? 1 : 0,
          ];
        }
      }

      const on = this.age < this.long / 2;
      t2[i] = on ? 1 : 0;
      if (model === 1) {
        // One runs as many times faster as the other runs slower.
        [t1, t3].forEach((out, side) => {
          const ratio = side === 0 ? this.ratio : 1 / this.ratio;
          out[i] = this.beat >= 0 && this.phases[side] % 1 < 0.5 ? 1 : 0;
          this.phases[side] += ratio / this.long;
        });
      } else {
        t1[i] = on && this.gates[0] ? 1 : 0;
        t3[i] = on && this.gates[1] ? 1 : 0;
      }
      this.age += 1;
    }
  `,
});

export const createRhythm = processorNode({ name: NAME, source, manifest: rhythm });
