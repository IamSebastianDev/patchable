import { processorNode } from '../instance/processor-node.factory.js';
import { processorSource } from '../instance/processor-source.js';
import { pitchShift } from './pitch-shift.manifest.js';

const NAME = 'patchable-pitch-shift';

/*
 * Two Hann-windowed read heads keep their sum at one while their delays sweep.
 * A second pair allows a new interval to crossfade in without retuning the pair
 * already sounding. Stereo shares the timing, never the recorded samples.
 */
const source = processorSource({
  name: NAME,
  parameters: { semitones: pitchShift.inputs.semitones.default },
  start: `
    this.window = Math.round(sampleRate * 0.08);
    this.length = this.window + 4;
    this.buffers = [new Float32Array(this.length), new Float32Array(this.length)];
    this.filters = [new Float64Array(4), new Float64Array(4)];
    this.phases = [0, 0];
    this.ratios = [2, 2];
    this.current = 0;
    this.fade = 1;
    this.shift = undefined;
    this.write = 0;
    this.wasClear = false;
    this.read = (buffer, phase) => {
      const position = (this.write - 2 - phase * this.window + this.length * 2) % this.length;
      const at = Math.floor(position);
      return buffer[at] + (buffer[(at + 1) % this.length] - buffer[at]) * (position - at);
    };
    this.voice = (buffer, phase) => {
      const other = (phase + 0.5) % 1;
      const weight = 0.5 - 0.5 * Math.cos(2 * Math.PI * phase);
      return this.read(buffer, phase) * weight + this.read(buffer, other) * (1 - weight);
    };
  `,
  block: `
    const [[left], [right], [clear]] = inputs;
    const [[outL], [outR]] = outputs;
    const shift = parameters.semitones[0];
    if (this.shift === undefined) {
      this.ratios.fill(2 ** (shift / 12));
      this.shift = shift;
    }
    // Finish the current transition before taking the latest target. Continuous
    // CV must not restart the fade every block and keep the original interval.
    if (shift !== this.shift && this.fade === 1) {
      const next = 1 - this.current;
      this.ratios[next] = 2 ** (shift / 12);
      this.phases[next] = this.phases[this.current];
      this.fade = 0;
      this.shift = shift;
    }
    // Four lowpass stages precede resampling; the highest ratio sets the band.
    const ratio = Math.max(1, this.ratios[0], this.ratios[1]);
    const corner = sampleRate * 0.35 / ratio;
    const alpha = 1 - Math.exp(-2 * Math.PI * corner / sampleRate);
    for (let i = 0; i < outL.length; i++) {
      const empty = (clear?.[i] ?? 0) > 0.5;
      if (empty && !this.wasClear) {
        this.buffers[0].fill(0);
        this.buffers[1].fill(0);
        this.filters[0].fill(0);
        this.filters[1].fill(0);
      }
      this.wasClear = empty;
      for (let side = 0; side < 2; side++) {
        let value = empty ? 0 : (side === 0 ? left?.[i] : right?.[i]) ?? 0;
        for (let stage = 0; stage < 4; stage++) {
          this.filters[side][stage] += alpha * (value - this.filters[side][stage]);
          value = this.filters[side][stage];
        }
        this.buffers[side][this.write] = value;
        const first = this.voice(this.buffers[side], this.phases[this.current]);
        const second = this.voice(this.buffers[side], this.phases[1 - this.current]);
        const sample = empty ? 0 : (this.fade === 1 ? first : first * (1 - this.fade) + second * this.fade);
        if (side === 0) outL[i] = sample;
        else outR[i] = sample;
      }
      for (let bank = 0; bank < 2; bank++) {
        this.phases[bank] = (this.phases[bank] + (1 - this.ratios[bank]) / this.window + 1) % 1;
      }
      if (this.fade < 1) {
        this.fade = Math.min(1, this.fade + 1 / (sampleRate * 0.05));
        if (this.fade === 1) {
          this.current = 1 - this.current;
          this.ratios[1 - this.current] = this.ratios[this.current];
          this.phases[1 - this.current] = this.phases[this.current];
        }
      }
      this.write = (this.write + 1) % this.length;
    }
  `,
});

export const createPitchShift = processorNode({ name: NAME, source, manifest: pitchShift });
