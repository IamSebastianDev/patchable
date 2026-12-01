/**
 * The brain of Sol and Nox: what Castor & Pollux's microcontroller does. It turns
 * jacks and knobs into a pitch and a pulse width for each of the two cores.
 *
 * Where it departs from the hardware:
 * - A cable is known to be there, so there is no guessing it from a voltage near 0.
 * - 0 at a pitch jack is middle C, as elsewhere in a rack, rather than C1. The
 *   knobs alone keep the hardware's range, from C1.
 * - What the hardware reaches with its button held down is on a second layer,
 *   switched by a button, as a mouse cannot hold one and turn a knob.
 * - The settings editor's options stay at their factory values.
 */
export const controlCode = `/*
 * Sol and Nox, adapted from the firmware of Castor & Pollux by Winterbloom,
 * github.com/wntrblm/Castor_and_Pollux. Not made or endorsed by Winterbloom.
 * Its notice:
 *
 * MIT License. Gemini firmware is copyright (c) 2020 Alethea Katherine Flowers /
 * Winterbloom. Permission is hereby granted, free of charge, to any person
 * obtaining a copy of this software and associated documentation files (the
 * "Software"), to deal in the Software without restriction, including without
 * limitation the rights to use, copy, modify, merge, publish, distribute,
 * sublicense, and/or sell copies of the Software, and to permit persons to whom
 * the Software is furnished to do so, subject to the following conditions: The
 * above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS
 * IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT
 * LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE
 * AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE
 * LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF
 * CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE
 * SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
 */

// @in1 Sol V/Oct
// @in2 Nox V/Oct
// @in3 Sol width CV
// @in4 Nox width CV
// @p1 Sol pitch
// @p2 Nox pitch
// @p3 Sol width
// @p4 Nox width
// @p5 LFO
// @p6 Mode
// @p7 Layer
// @out1 Sol pitch
// @out2 Nox pitch
// @out3 Sol width
// @out4 Nox width

const CHORUS = 0;
const PWM = 1;
const FM = 2;
const SYNC = 3;

// Octaves above C0: where the knobs start by themselves, and where 0 V/Oct sits.
const KNOBS_FROM = 1;
const MIDDLE_C = 4;

const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
// A reading of the hardware's 12 bit converter, from 0 to 1.
const code = (value) => Math.round(clamp(value, 0, 1) * 4095);

// A pitch knob is slower within an octave of its middle, to tune by.
const notched = (knob) => {
  const value = -1.2 + 2.4 * knob;
  if (value <= -1 || value >= 1) return value;

  const t = (value + 1) / 2;
  const u = 1 - t;
  return -(u ** 3) + 3 * u * u * t * 0.6 - 3 * t * t * u * 0.6 + t ** 3;
};

// Chorus and sync move Nox alone, by the LFO knob; FM moves both, by their width.
const depth = (mode, second, amount, lfoKnob) => {
  if (mode === FM) return amount;
  return second && mode !== PWM ? lfoKnob : 0;
};

// Fine tuning, modulation and the limits of seven octaves come last, for both.
const finish = (pitch, tune, amount, lfo) => {
  const over = amount - 0.06;
  const moved = over > 0 ? 0.05 * lfo * over : 0;
  return clamp(pitch + moved + tune, 0, 7);
};

// What a width of 0 to 4095 comes to as a share of the ramp. It wraps around at
// the top, as the hardware's does.
const duty = (width) => {
  const scaled = Math.trunc((Math.floor((width * 65536) / 4095) * 3100) / 65536);
  return ((scaled % 3100) & 4095) / 4095;
};

const width = (mode, knob, cv, centre, lfo) => {
  const direct = code(knob) + code(cv);
  if (mode === CHORUS || mode === SYNC) return duty(direct);
  if (mode === FM) return duty(code(centre));

  return duty(code(centre) + Math.floor(1920 * (direct / 4095) * lfo));
};

/*
 * Five knobs with two settings each, in the order of p: both pitches, both widths
 * and the LFO. On the second layer they set both fine tunings, both pulse centres and the
 * LFO's rate. A knob sets only the layer it is on, once it moves; the other holds.
 * Until something moves, the plain layer stands where the knobs do, and the
 * tweaks as the hardware starts: no fine tuning, centred pulses, 0.2 Hz.
 */
const tweaks = [0.5, 0.5, 0.5, 0.5, 0.2 / 6];
const was = [0, 0, 0, 0, 0];
let plain;

const turn = () => {
  const first = plain === undefined;
  if (first) plain = [p[0], p[1], p[2], p[3], p[4]];

  const second = p[6] > 0.5;
  for (let knob = 0; knob < 5; knob += 1) {
    if (!first && p[knob] !== was[knob]) {
      keep.plain ??= plain.slice();
      keep.tweaks ??= tweaks.slice();
      (second ? keep.tweaks : keep.plain)[knob] = p[knob];
    }
    was[knob] = p[knob];
  }
};

return () => {
  turn();
  const [pitchA, pitchB, widthA, widthB, lfoKnob] = keep.plain ?? plain;
  const [tuneA, tuneB, centreA, centreB, rateKnob] = keep.tweaks ?? tweaks;

  const mode = clamp(Math.round(p[5]), CHORUS, SYNC);

  // A triangle from 1 to -1 and back, its rate set on the second layer, except where the
  // LFO knob sets it and the width knobs set how deep it goes.
  const rate = 6 * (mode === PWM || mode === FM ? lfoKnob : rateKnob);
  state.phase = ((state.phase ?? 0) + rate / sampleRate) % 1;
  const lfo = -1 + Math.abs(-2 + 4 * state.phase);

  const widthCvA = clamp(inputs[2], 0, 1);
  const widthCvB = clamp(inputs[3], 0, 1);

  // Sol: with nothing at its jack the knob sweeps six octaves in semitones.
  const coarse = KNOBS_FROM + Math.round(pitchA * 72) / 12;
  const pitched = MIDDLE_C + inputs[0] + notched(pitchA);
  const sol = finish(
    patched[0] ? pitched : coarse,
    0.4 * tuneA - 0.2,
    depth(mode, false, widthA + widthCvA, lfoKnob),
    lfo,
  );

  // Nox hears Sol's jack while its own is empty, and follows Sol when both are.
  const heard = patched[1] || patched[0];
  const cv = patched[1] ? inputs[1] : inputs[0];
  const base = heard ? MIDDLE_C + cv : sol;
  // In sync its knob only goes up, by as much as three octaves.
  const offset = mode === SYNC ? 3 * pitchB : notched(pitchB);
  const nox = finish(
    base + offset,
    0.4 * tuneB - 0.2,
    depth(mode, true, widthB + widthCvB, lfoKnob),
    lfo,
  );

  out[0] = sol;
  out[1] = nox;
  out[2] = width(mode, widthA, widthCvA, centreA, lfo);
  out[3] = width(mode, widthB, widthCvB, centreB, lfo);
};
`;
