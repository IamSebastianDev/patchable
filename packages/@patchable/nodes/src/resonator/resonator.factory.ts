import { processorNode } from '../instance/processor-node.factory.js';
import { processorSource } from '../instance/processor-source.js';
import { resonator } from './resonator.manifest.js';

const NAME = 'patchable-resonator';
/** C3, where a tune of 0 and no voltage leaves it. */
const BASE = 130.81;
/** How many ways a bar rings, and how long a string's line is. */
const MODES = 24;
const LINE = 4096;

const parameters = Object.fromEntries(
  Object.entries(resonator.inputs).flatMap(([name, port]) =>
    port.type === 'value' ? [[name, port.default]] : [],
  ),
);

/*
 * A bar is a bank of two pole filters, each one way it rings. A string is a delay
 * as long as its period, fed back through a filter, after Karplus and Strong.
 * Each voice keeps the pitch it was last plucked at, so that it rings on there
 * while the next one is played.
 */
const source = processorSource({
  name: NAME,
  parameters,
  start: `
    this.voices = Array.from({ length: 4 }, () => ({
      pitch: 0,
      hit: 0,
      burst: 0,
      soft: 0,
      write: 0,
      modes: new Float64Array(${MODES} * 2),
      lines: Array.from({ length: 4 }, () => new Float32Array(${LINE})),
      kept: new Float64Array(4),
      passed: new Float64Array(4),
    }));
    this.now = 0;
    this.high = false;
    this.last = 0;
    this.quiet = 0;
    // The intervals of the strings that sound together, from one note to a chord.
    this.sets = [
      [1, 1.003, 2, 2.004], [1, 1.5, 2, 3], [1, 1.335, 2, 2.67],
      [1, 1.26, 1.498, 2], [1, 1.189, 1.498, 2], [1, 1.498, 2.245, 2.997],
    ];
  `,
  block: `
    const [[input], [strum], [pitch]] = inputs;
    const [[odd], [even]] = outputs;
    const knob = (name) => parameters[name][0];
    const model = Math.round(knob('model'));
    const many = [1, 2, 4][Math.round(knob('voices'))];
    const structure = knob('structure');
    const brightness = knob('brightness');
    const position = 0.03 + knob('position') * 0.47;
    const seconds = 0.08 * Math.pow(150, knob('damping'));
    const tune = knob('tune') / 12;

    // What each way a bar rings is tuned to, how hard it is struck and how long it
    // lasts, worked out once a block for each voice that is in use.
    const banks = model !== 0 ? [] : this.voices.slice(0, many).map((voice) => {
      const hertz = ${BASE} * Math.pow(2, voice.pitch + tune);
      const stiff = structure * structure * 0.08;
      return Array.from({ length: ${MODES} }, (_, k) => {
        const partial = (k + 1) * Math.sqrt(1 + stiff * ((k + 1) * (k + 1) - 1));
        const turn = 2 * Math.PI * hertz * partial / sampleRate;
        if (turn >= 2.8) return undefined;
        const lasts = seconds / (1 + k * (1 - brightness) * 0.7);
        const ring = Math.exp(-6.9 / (lasts * sampleRate));
        const level = Math.sin((k + 1) * Math.PI * position) * Math.pow(0.35 + brightness * 0.64, k);
        return {
          one: 2 * ring * Math.cos(turn),
          two: ring * ring,
          hit: level * Math.sin(turn),
          fed: level * Math.sin(turn) * Math.sqrt(1 - ring) * 0.6,
        };
      });
    });

    for (let i = 0; i < odd.length; i += 1) {
      const note = pitch?.[i] ?? 0;
      const up = (strum?.[i] ?? 0) > 0.5;
      // A pluck is a gate going up, or the note jumping by more than a quarter tone,
      // but never twice within a hundredth of a second.
      this.quiet -= 1;
      if (((up && !this.high) || Math.abs(note - this.last) > 1 / 24) && this.quiet <= 0) {
        this.now = (this.now + 1) % many;
        const voice = this.voices[this.now];
        voice.pitch = note;
        voice.hit = 1;
        voice.burst = Math.ceil(sampleRate / (${BASE} * Math.pow(2, note + tune)));
        this.quiet = sampleRate / 100;
      }
      this.high = up;
      this.last = note;
      // The voice last plucked follows its note, so that it can be bent.
      this.voices[this.now % many].pitch = note;

      const fed = input?.[i] ?? 0;
      let left = 0;
      let right = 0;
      for (let v = 0; v < many; v += 1) {
        const voice = this.voices[v];
        const own = v === this.now % many ? fed : 0;

        if (model === 0) {
          const bank = banks[v];
          for (let k = 0; k < ${MODES}; k += 1) {
            const mode = bank[k];
            if (!mode) continue;
            const before = voice.modes[k * 2];
            const next = mode.one * before - mode.two * voice.modes[k * 2 + 1]
              + voice.hit * mode.hit + own * mode.fed;
            voice.modes[k * 2 + 1] = before;
            voice.modes[k * 2] = next;
            if (k % 2 === 0) left += next * 0.5;
            else right += next * 0.5;
          }
        } else {
          const hertz = ${BASE} * Math.pow(2, voice.pitch + tune);
          const noise = voice.burst > 0 ? Math.random() * 2 - 1 : 0;
          voice.burst -= 1;
          voice.soft += (0.08 + brightness * 0.9) * (noise - voice.soft);
          const struck = voice.soft + own * 0.15;
          const count = model === 1 ? 4 : 1;
          const at = structure * (this.sets.length - 1);
          const set = this.sets[Math.round(at)];

          for (let s = 0; s < count; s += 1) {
            const line = voice.lines[s];
            const period = Math.min(${LINE} - 2, sampleRate / (hertz * (model === 1 ? set[s] : 1)));
            const read = (delay) => {
              const from = (voice.write - delay + ${LINE}) % ${LINE};
              const whole = Math.floor(from);
              return line[whole] + (line[(whole + 1) % ${LINE}] - line[whole]) * (from - whole);
            };
            const back = read(period);
            voice.kept[s] += (0.25 + brightness * 0.74) * (back - voice.kept[s]);
            // One string may be stiff, which an all pass in its loop makes of it.
            const stiff = model === 2 ? structure * 0.6 : 0;
            const bent = -stiff * voice.kept[s] + voice.passed[s];
            voice.passed[s] = voice.kept[s] + stiff * bent;
            const feedback = Math.exp(-6.9 * period / (seconds * sampleRate));
            line[voice.write] = Math.max(-2, Math.min(2, struck + feedback * bent));

            // Heard where it is picked up, which hollows out some of its harmonics.
            const picked = back - read(Math.max(1, period * position));
            if (model === 2) {
              left += back * 0.7;
              right += picked * 0.5;
            } else if (s % 2 === 0) left += picked * 0.35;
            else right += picked * 0.35;
          }
          voice.write = (voice.write + 1) % ${LINE};
        }
        voice.hit = 0;
      }

      odd[i] = Math.tanh(left * 0.8);
      even[i] = Math.tanh(right * 0.8);
    }
  `,
});

export const createResonator = processorNode({ name: NAME, source, manifest: resonator });
