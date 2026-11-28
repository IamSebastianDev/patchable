import { processorNode } from '../instance/processor-node.factory.js';
import { processorSource } from '../instance/processor-source.js';
import { drum } from './drum.manifest.js';

const NAME = 'patchable-drum';

const { attack, decay, tune } = drum.inputs;

/*
 * Each sound is a few oscillators and noise, with how long it takes to die away
 * of its own. A voice is given the time since it was struck, and what it keeps
 * from sample to sample: phases and the memory of its filters.
 */
const source = processorSource({
  name: NAME,
  parameters: { sound: 0, attack: attack.default, decay: decay.default, tune: tune.default },
  start: `
    this.high = false;
    this.time = -1;
    this.phases = new Float64Array(6);
    this.low = 0;
    this.band = 0;

    const turn = (index, hertz) => {
      this.phases[index] = (this.phases[index] + hertz / sampleRate) % 1;
      return this.phases[index];
    };
    const sine = (index, hertz) => Math.sin(2 * Math.PI * turn(index, hertz));
    const square = (index, hertz) => (turn(index, hertz) < 0.5 ? 1 : -1);
    const noise = () => Math.random() * 2 - 1;
    // A state variable filter: its low, band and high pass at once.
    const filter = (value, hertz, damping) => {
      const f = 2 * Math.sin(Math.PI * Math.min(hertz, sampleRate / 6) / sampleRate);
      this.low += f * this.band;
      const high = value - this.low - damping * this.band;
      this.band += f * high;
      return { low: this.low, band: this.band, high };
    };
    // Six squares that do not agree, which is what metal sounds like.
    const metal = (pitch) =>
      [205.3, 304.4, 369.6, 522.7, 540, 800]
        .reduce((sum, hertz, index) => sum + square(index, hertz * pitch), 0) / 6;
    const fall = (time, length) => Math.exp(-time / length);

    // In the order of the options: kick, snare, hat, open, clap, tom, rim, bell.
    this.voices = [
      { length: 0.12, play: (t, p) => sine(0, 50 * p * (1 + 3 * fall(t, 0.03))) },
      {
        length: 0.08,
        play: (t, p) =>
          0.5 * sine(0, 185 * p) * fall(t, 0.05) + 0.7 * filter(noise(), 1800 * p, 1.2).high,
      },
      { length: 0.018, play: (t, p) => 1.6 * filter(metal(p * 1.6), 7000, 0.8).high },
      { length: 0.16, play: (t, p) => 1.6 * filter(metal(p * 1.6), 7000, 0.8).high },
      {
        length: 0.08,
        // Three hands a hundredth of a second apart, and then the room.
        play: (t, p) =>
          1.4 * filter(noise(), 1200 * p, 0.6).band * (t < 0.03 ? fall(t % 0.01, 0.003) : 1),
      },
      { length: 0.14, play: (t, p) => sine(0, 110 * p * (1 + 0.6 * fall(t, 0.05))) },
      {
        length: 0.012,
        play: (t, p) => 0.6 * sine(0, 1700 * p) + 0.4 * sine(1, 480 * p) + 0.2 * noise(),
      },
      {
        length: 0.11,
        play: (t, p) => filter(0.5 * (square(0, 540 * p) + square(1, 800 * p)), 800 * p, 0.5).band,
      },
    ];
  `,
  block: `
    const [[trigger], [attackCv], [decayCv]] = inputs;
    const [[out]] = outputs;
    const voice = this.voices[Math.round(parameters.sound[0])] ?? this.voices[0];
    const pitch = Math.pow(2, parameters.tune[0] / 12);

    for (let i = 0; i < out.length; i += 1) {
      const struck = trigger !== undefined && trigger[i] > 0.5;
      if (struck && !this.high) {
        this.time = 0;
        this.phases.fill(0);
        this.low = 0;
        this.band = 0;
      }
      this.high = struck;

      if (this.time < 0) {
        out[i] = 0;
        continue;
      }

      const rise = Math.max(0, parameters.attack[0] + (attackCv === undefined ? 0 : attackCv[i] * 0.5));
      const stretch = parameters.decay[0] * Math.pow(4, decayCv === undefined ? 0 : decayCv[i]);
      const t = this.time;
      const level = t < rise ? t / rise : Math.exp(-(t - rise) / (voice.length * stretch));
      out[i] = Math.max(-1, Math.min(1, 0.8 * level * voice.play(t, pitch)));

      this.time = t >= rise && level < 0.0005 ? -1 : t + 1 / sampleRate;
    }
  `,
});

export const createDrum = processorNode({ name: NAME, source, manifest: drum });
