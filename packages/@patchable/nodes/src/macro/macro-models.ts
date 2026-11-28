/*
 * The models, as source for the processor. Each is given a voice's phases, the
 * step they take a sample, and the three macros from 0 to 1, and answers with
 * what goes out and what goes to aux, each within -1 and 1.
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

  // In the order of the options: analog, fold, fm, chord.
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
  ];
`;
