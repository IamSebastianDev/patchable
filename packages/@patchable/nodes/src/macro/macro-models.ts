/*
 * The models, as source for the processor. Each is given the voice, which holds
 * its phases and says whether it was just struck or drones, the step a phase takes
 * a sample, and the three macros from 0 to 1. It answers with what goes out and
 * what goes to aux, each within -1 and 1.
 */
export const macroModels = `
  // Rounds the corner of a jump, which would else sound as noise above the notes.
  const blep = (phase, step) => {
    if (phase < step) { const t = phase / step; return t + t - t * t - 1; }
    if (phase > 1 - step) { const t = (phase - 1) / step; return t * t + t + t + 1; }
    return 0;
  };
  const saw = (phase, step) => 2 * phase - 1 - blep(phase, step);
  const pulse = (phase, step, width) =>
    (phase < width ? 1 : -1) + blep(phase, step) - blep((phase + 1 - width) % 1, step);
  const sin = (phase) => Math.sin(2 * Math.PI * phase);
  const triangle = (phase) => 1 - 4 * Math.abs(phase - 0.5);
  const mix = (a, b, amount) => a + (b - a) * amount;
  // From one shape to the next and on to the third, as the amount goes up.
  const morphed = (amount, first, second, third) =>
    amount < 0.5 ? mix(first, second, amount * 2) : mix(second, third, amount * 2 - 1);

  const RATIOS = [0.5, 1, 1.5, 2, 3, 3.5, 4, 5, 7, 11];
  const CHORDS = [
    [0, 0, 12, 12], [0, 7, 12, 19], [0, 3, 7, 12], [0, 4, 7, 12], [0, 5, 7, 12],
    [0, 3, 7, 10], [0, 4, 7, 11], [0, 4, 7, 10], [0, 3, 10, 14],
  ];

  // Four banks of eight waves, each wave made of up to sixteen harmonics.
  const SIZE = 256;
  const spectra = [
    (wave, k) => (k <= 1 + wave * 2 ? 1 / k : 0),
    (wave, k) => (k % 2 === 1 && k <= 1 + wave * 2 ? 1 / k : 0),
    (wave, k) => Math.exp(-((k - 1 - wave * 1.8) ** 2) / 2),
    (wave, k) => ((k * 7 + wave * 13) % 11) / 11 / Math.sqrt(k),
  ];
  const BANKS = spectra.map((spectrum) =>
    Array.from({ length: 8 }, (_, wave) => {
      const table = Float32Array.from({ length: SIZE }, (_, at) => {
        let sum = 0;
        for (let k = 1; k <= 16; k += 1) sum += spectrum(wave, k) * sin((k * at) / SIZE);
        return sum;
      });
      const peak = table.reduce((most, value) => Math.max(most, Math.abs(value)), 0) || 1;
      return table.map((value) => value / peak);
    }),
  );
  const read = (table, phase) => table[Math.floor(phase * SIZE) % SIZE];

  // The string: what has been sounding, as far back as the lowest note needs.
  const LINE = 8192;

  // The formants of a, e, i, o and u, in hertz.
  const VOWELS = [
    [730, 1090, 2440], [530, 1840, 2480], [270, 2290, 3010], [570, 840, 2410], [300, 870, 2240],
  ];
  // How the ways a bar rings are spaced, and what the squares of a hat are tuned to.
  const BAR = [1, 2.76, 5.4, 8.93, 13.34, 18.64];
  const METAL = [8.1, 12.04, 14.6, 20.4, 21.6, 31.9];
  // Whether a drum is hit with this sample: when struck, and four times a second
  // while it drones.
  const struck = (voice) => {
    voice.since = voice.drones ? (voice.since ?? sampleRate) + 1 : sampleRate;
    const again = voice.drones && voice.since >= sampleRate / 4;
    if (again || voice.strikes) voice.since = 0;

    return again || voice.strikes;
  };

  // How much each is raised, so that going from one to another is no jump in
  // loudness. In the order of the options, as the models are.
  const LEVELS = [1.6, 1, 1, 1.5, 1.2, 1, 1, 1.5, 1.2, 1.4, 1.3, 1.8, 1, 1, 1.2, 1.4];

  // In the order of the options: analog, fold, fm, grain, additive, table, chord,
  // speech, swarm, noise, particle, string, modal, kick, snare, hat.
  const MODELS = [
    // Two oscillators drifting apart by harmonics, saw to pulse by morph.
    (voice, step, harmonics, timbre, morph) => {
      const apart = step * Math.pow(2, harmonics * harmonics);
      const a = voice.turn(0, step);
      const b = voice.turn(1, apart);
      const width = 0.5 - 0.45 * timbre;
      const first = mix(saw(a, step), pulse(a, step, width), morph);
      const second = mix(saw(b, apart), pulse(b, apart, width), morph);
      const under = voice.turn(2, step / 2);

      return [0.5 * (first + second), 0.5 * (pulse(under, step / 2, 0.5) + saw(a, step))];
    },
    // A wave pushed past the edges and folded back: timbre how hard, harmonics
    // how lopsided, morph from sine to triangle to saw.
    (voice, step, harmonics, timbre, morph) => {
      const phase = voice.turn(0, step);
      const wave = morphed(morph, sin(phase), triangle(phase), saw(phase, step));
      const pushed = wave * (1 + timbre * timbre * 7) + (harmonics - 0.5) * 1.5;

      return [Math.sin(pushed * Math.PI / 2), triangle(((pushed + 1) / 4 % 1 + 1) % 1)];
    },
    // One sine bending the pitch of another: harmonics their ratio, timbre how
    // far, morph how much the first bends itself.
    (voice, step, harmonics, timbre, morph) => {
      const ratio = RATIOS[Math.round(harmonics * (RATIOS.length - 1))];
      const own = voice.turn(1, step * ratio);
      const bender = Math.sin(2 * Math.PI * own + morph * 1.5 * voice.memory);
      voice.memory = bender;
      const carrier = voice.turn(0, step);

      return [sin(carrier + timbre * timbre * 1.2 * bender), bender];
    },
    // Two formants, struck anew each period: timbre where the first is, harmonics
    // how far above it the second, morph how quickly each period dies.
    (voice, step, harmonics, timbre, morph) => {
      const phase = voice.turn(0, step);
      const first = 1 + timbre * 15;
      const window = Math.pow(1 - phase, 0.5 + morph * 6);
      const low = sin((phase * first) % 1) * window;
      const high = sin((phase * first * (1 + harmonics * 3)) % 1) * window;

      return [(low + high) / 2, low];
    },
    // Sines on top of one another: timbre where the loudest harmonic is, morph how
    // many come with it, harmonics how far the even ones are taken away. Aux is
    // an organ's few.
    (voice, step, harmonics, timbre, morph) => {
      const phase = voice.turn(0, step);
      const centre = 1 + timbre * 11;
      const width = 0.5 + morph * 8;
      let sum = 0;
      let total = 0;
      let organ = 0;
      for (let k = 1; k <= 12 && k * step < 0.45; k += 1) {
        const wave = sin((phase * k) % 1);
        const level = Math.exp(-(((k - centre) / width) ** 2)) * (k % 2 === 0 ? 1 - harmonics : 1);
        sum += level * wave;
        total += level;
        if (k === 1 || k === 2 || k === 3 || k === 4 || k === 6 || k === 8) organ += wave / 4;
      }

      return [sum / Math.max(1, total), Math.max(-1, Math.min(1, organ))];
    },
    // Through a bank of waves: harmonics the bank, timbre where in it, morph how
    // coarsely it is stepped. Aux is the same an octave down.
    (voice, step, harmonics, timbre, morph) => {
      const bank = BANKS[Math.round(harmonics * (BANKS.length - 1))];
      const at = timbre * 7;
      const low = Math.floor(at);
      const levels = 2 + Math.round((1 - morph) ** 2 * 126);
      const value = (phase) => {
        const wave = mix(read(bank[low], phase), read(bank[Math.min(7, low + 1)], phase), at - low);
        return Math.round(wave * levels) / levels;
      };

      return [value(voice.turn(0, step)), value(voice.turn(1, step / 2))];
    },
    // Four voices: harmonics the chord, timbre lifts notes up an octave one by
    // one, morph from sine to triangle to saw. Aux is the root alone.
    (voice, step, harmonics, timbre, morph) => {
      const chord = CHORDS[Math.round(harmonics * (CHORDS.length - 1))];
      const lifted = Math.round(timbre * chord.length);
      let sum = 0;
      let root = 0;
      for (let note = 0; note < chord.length; note += 1) {
        const semitones = chord[note] + (note < lifted ? 12 : 0);
        const own = step * Math.pow(2, semitones / 12);
        const phase = voice.turn(note, own);
        const wave = morphed(morph, sin(phase), triangle(phase), saw(phase, own));
        sum += wave;
        if (note === 0) root = wave;
      }

      return [sum / chord.length, root];
    },
    // A voice saying vowels: morph which, timbre how large the mouth, harmonics from
    // voiced to whispered. Aux is what is voiced, unshaped.
    (voice, step, harmonics, timbre, morph) => {
      const buzz = pulse(voice.turn(0, step), step, 0.2);
      const source = mix(buzz, Math.random() * 2 - 1, harmonics);
      const at = morph * (VOWELS.length - 1);
      const low = Math.floor(at);
      const high = Math.min(VOWELS.length - 1, low + 1);
      voice.mouth ??= new Float64Array(6);
      let sum = 0;
      for (let k = 0; k < 3; k += 1) {
        const hertz = mix(VOWELS[low][k], VOWELS[high][k], at - low) * (0.7 + timbre * 0.7);
        const f = 2 * Math.sin(Math.PI * Math.min(hertz / sampleRate, 1 / 6));
        voice.mouth[k * 2] += f * voice.mouth[k * 2 + 1];
        const over = source - voice.mouth[k * 2] - 0.12 * voice.mouth[k * 2 + 1];
        voice.mouth[k * 2 + 1] += f * over;
        sum += voice.mouth[k * 2 + 1] / (k + 1);
      }

      return [sum / 8, source / 2];
    },
    // Eight saws in short grains, each at a pitch of its own: harmonics how far
    // apart, timbre how many sound, morph how long a grain lasts. Aux is sines.
    (voice, step, harmonics, timbre, morph) => {
      voice.swarm ??= Array.from({ length: 8 }, (_, n) => ({ phase: 0, left: n / 8, off: 0, on: true }));
      const rate = 1 / (0.01 * Math.pow(40, morph) * sampleRate);
      let sum = 0;
      let soft = 0;
      for (const bee of voice.swarm) {
        bee.left -= rate;
        if (bee.left <= 0) {
          bee.left = 1;
          bee.off = (Math.random() * 2 - 1) * harmonics;
          bee.on = Math.random() < 0.15 + timbre * 0.85;
        }
        const own = step * Math.pow(2, bee.off);
        bee.phase = (bee.phase + own) % 1;
        if (!bee.on) continue;

        const swell = Math.sin(Math.PI * bee.left);
        sum += swell * saw(bee.phase, own);
        soft += swell * sin(bee.phase);
      }

      return [sum / 3, soft / 3];
    },
    // Noise through a filter that follows the pitch: harmonics from low through
    // band to high pass, timbre how often the noise changes, morph how it rings.
    (voice, step, harmonics, timbre, morph) => {
      const clock = voice.turn(0, Math.min(1, step * 4 * Math.pow(200, timbre)));
      if (clock < voice.clock) voice.held = Math.random() * 2 - 1;
      voice.clock = clock;

      const f = 2 * Math.sin(Math.PI * Math.min(step * 2, 1 / 6));
      const damping = 1.4 - morph * 1.36;
      voice.low += f * voice.band;
      const high = voice.held - voice.low - damping * voice.band;
      voice.band += f * high;
      const chosen = morphed(harmonics, voice.low, voice.band, high);
      const within = (value) => Math.max(-1, Math.min(1, value));

      return [within(chosen * (0.5 + 0.5 * damping)), within(voice.band * damping)];
    },
    // Specks of dust, each ringing a filter of its own: harmonics how far their
    // pitches scatter, timbre how many fall, morph how long each rings.
    (voice, step, harmonics, timbre, morph) => {
      voice.dust ??= Array.from({ length: 4 }, () => ({ low: 0, band: 0, f: 0.05 }));
      const chance = (8 * Math.pow(60, timbre)) / sampleRate;
      const damping = 0.2 - morph * 0.196;
      let sum = 0;
      let specks = 0;
      for (const speck of voice.dust) {
        if (Math.random() < chance) {
          const hertz = step * Math.pow(2, 1 + (Math.random() * 2 - 1) * harmonics * 2);
          speck.f = 2 * Math.sin(Math.PI * Math.min(hertz, 1 / 6));
          speck.band += Math.random() < 0.5 ? -1 : 1;
          specks += 0.5;
        }
        speck.low += speck.f * speck.band;
        speck.band += speck.f * (-speck.low - damping * speck.band);
        sum += speck.band;
      }

      return [Math.max(-1, Math.min(1, sum * 0.7)), Math.min(1, specks)];
    },
    // A plucked string, by Karplus and Strong: harmonics how long it rings, timbre
    // how bright, morph how soft the pluck. Droning, it is bowed with noise.
    (voice, step, harmonics, timbre, morph) => {
      voice.line ??= new Float32Array(LINE);
      const period = Math.min(LINE - 2, 1 / Math.max(step, 1 / LINE));
      if (voice.strikes) voice.burst = Math.ceil(period);

      const back = (delay) => {
        const at = (voice.write - delay + LINE) % LINE;
        const whole = Math.floor(at);
        return mix(voice.line[whole], voice.line[(whole + 1) % LINE], at - whole);
      };
      const noise = Math.random() * 2 - 1;
      voice.soft += (1 - morph * 0.9) * (noise - voice.soft);
      const pluck = voice.burst > 0 ? voice.soft : voice.drones ? voice.soft * 0.18 : 0;
      voice.burst -= 1;
      voice.memory += (0.15 + timbre * 0.85) * (back(period) - voice.memory);
      const ring = 0.93 + 0.0695 * harmonics;
      const value = Math.max(-1, Math.min(1, pluck + ring * voice.memory));
      voice.line[voice.write] = value;
      voice.write = (voice.write + 1) % LINE;

      return [value, back(period / 2)];
    },
    // Something struck, ringing in six ways: harmonics from a string's to a bar's,
    // timbre how bright, morph how long. Droning, it is struck over and over.
    (voice, step, harmonics, timbre, morph) => {
      voice.modes ??= new Float64Array(12);
      const hit = struck(voice) ? 1 : 0;
      const ring = Math.exp(-1 / (0.05 * Math.pow(60, morph) * sampleRate));
      let sum = 0;
      let odd = 0;
      for (let k = 0; k < 6; k += 1) {
        const turn = 2 * Math.PI * Math.min(0.45, step * mix(k + 1, BAR[k], harmonics));
        const one = voice.modes[k * 2];
        const next = 2 * ring * Math.cos(turn) * one - ring * ring * voice.modes[k * 2 + 1]
          + hit * Math.sin(turn) * Math.pow(0.2 + timbre * 0.8, k);
        voice.modes[k * 2 + 1] = one;
        voice.modes[k * 2] = next;
        sum += next;
        if (k % 2 === 0) odd += next;
      }

      return [Math.max(-1, Math.min(1, sum * 0.6)), Math.max(-1, Math.min(1, odd * 0.6))];
    },
    // A bass drum, a sine falling in pitch: timbre how far it falls, morph how long
    // it lasts, harmonics how hard it is driven. Aux is the sine undriven.
    (voice, step, harmonics, timbre, morph) => {
      if (struck(voice)) {
        voice.hit = 1;
        voice.snap = 1;
        voice.phases[0] = 0;
      }
      const phase = voice.turn(0, step * 0.4 * (1 + voice.snap * (1 + timbre * 8)));
      voice.snap *= Math.exp(-1 / (0.02 * sampleRate));
      voice.hit *= Math.exp(-1 / (0.03 * Math.pow(20, morph) * sampleRate));
      const body = sin(phase) * voice.hit;

      return [Math.tanh(body * (1 + harmonics * 5)), body];
    },
    // A snare: two tones and a rattle of noise. Harmonics from tone to noise, timbre
    // how bright the noise, morph how long. Aux is the noise alone.
    (voice, step, harmonics, timbre, morph) => {
      if (struck(voice)) voice.hit = 1;
      voice.hit *= Math.exp(-1 / (0.02 * Math.pow(15, morph) * sampleRate));
      const tone = (sin(voice.turn(0, step * 1.4)) + sin(voice.turn(1, step * 2.3))) / 2;
      const noise = Math.random() * 2 - 1;
      voice.soft += (0.05 + timbre * 0.9) * (noise - voice.soft);
      const rattle = (noise - voice.soft * 0.7) * voice.hit * 0.7;

      return [mix(tone * voice.hit, rattle, harmonics), rattle];
    },
    // A hi-hat, six squares that do not agree, cut high: harmonics from them to
    // noise, timbre how high the cut, morph how long. Aux is cut less.
    (voice, step, harmonics, timbre, morph) => {
      if (struck(voice)) voice.hit = 1;
      voice.hit *= Math.exp(-1 / (0.01 * Math.pow(40, morph) * sampleRate));
      voice.metal ??= new Float64Array(6);
      let squares = 0;
      for (let k = 0; k < 6; k += 1) {
        voice.metal[k] = (voice.metal[k] + step * METAL[k]) % 1;
        squares += voice.metal[k] < 0.5 ? 1 : -1;
      }
      const source = mix(squares / 6, Math.random() * 2 - 1, harmonics);
      voice.low += (0.2 + timbre * 0.7) * (source - voice.low);
      const cut = (source - voice.low) * voice.hit;

      return [Math.max(-1, Math.min(1, cut * 1.5)), source * voice.hit];
    },
  ];
`;
