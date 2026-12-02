import type { ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../../parts/with-parts.js';
import { halosPanel } from './halos-panel.js';
import { halosControlCode } from './halos-control-code.js';
import { halosMotionCode } from './halos-motion-code.js';
import { halosMixCode } from './halos-mix-code.js';
import { halosModeCode } from './halos-mode-code.js';

const parts: PartTexts = {
  mode: ['Mode', 'Room, Plate, Hall or Cloud; the circulating tail stays as the space changes.'],
  size: ['Size', 'The scale of the space, from a quarter to four times.'],
  decay: ['Decay', 'Nominal seconds for the base tail to fall by 60 dB, from 0.3 to 60.'],
  pre_delay: ['Pre-delay', 'Seconds before the first wet sound, leaving the dry sound immediate.'],
  diffusion: ['Diffusion', 'From individually heard reflections towards a dense field.'],
  tone: ['Tone', 'High-frequency damping of the circulating sound.'],
  shimmer: ['Shimmer', 'How much of the circulation passes through the pitched, filtered branch.'],
  interval: [
    'Interval',
    'Pitch shift for each passage: an octave below, a fifth, an octave, or an octave and a fifth.',
  ],
  shade: ['Shade', 'The high cut of the shimmer branch, independent of Tone.'],
  regen: ['Regen', 'Level of Return L and R; with neither patched, it adds nothing.'],
  mix: ['Mix', 'From dry stereo sound to only the reverberation.'],
  width: ['Width', 'From a mono wet field to full stereo; the dry sound keeps its width.'],
  rate: ['Drift rate', 'Speed of the independent Drift output, from minutes to quick movement.'],
  freeze: ['Freeze', 'Holds the late field until both this pad and Freeze Gate are off.'],
  clear: ['Clear', 'Empties the wet memory and keeps its input closed while held.'],
  in_l: ['In L', 'Left input, and the right input while In R is unpatched.'],
  in_r: ['In R', 'Independent right input; normalled to In L.'],
  out_l: ['Out L', 'The final left dry/wet mix.'],
  out_r: ['Out R', 'The final right dry/wet mix.'],
  send_l: ['Send L', 'Left wet field, before Mix and Width. Patch to Return for regeneration.'],
  send_r: ['Send R', 'Right wet field, before Mix and Width.'],
  return_l: ['Return L', 'Extra left excitation, controlled by Regen; silent while unpatched.'],
  return_r: ['Return R', 'Extra right excitation, independent of Return L.'],
  size_cv: ['Size CV', 'One unit doubles Size, minus one halves it.'],
  decay_cv: ['Decay CV', 'One unit doubles Decay, minus one halves it.'],
  tone_cv: ['Tone CV', 'One unit doubles the damping corner, minus one halves it.'],
  shimmer_cv: ['Shimmer CV', 'One unit adds a quarter to Shimmer.'],
  regen_cv: ['Regen CV', 'One unit adds a quarter to Regen.'],
  mix_cv: ['Mix CV', 'One unit adds a quarter to Mix.'],
  freeze_gate: ['Freeze gate', 'Holds the late field while above 0.5, independently of the pad.'],
  clear_gate: [
    'Clear gate',
    'Empties and holds the wet memory while above 0.5; takes priority over Freeze.',
  ],
  drift: [
    'Drift',
    'A smooth independent wander between minus one and one. Patch it to a CV input.',
  ],
  envelope: ['Envelope', 'Input level, from zero to one, with a 20 ms attack and 1.5 s release.'],
};

const sides = ['l', 'r'] as const;

/** Stereo spaces and pitched light. All self-modulation is made with actual cables. */
export const halos: ModuleSpec = withParts(parts)({
  id: 'Organic Ambiance:Halos',
  name: 'Halos',
  manual: `## Getting started

Patch audio to **In L** and optionally **In R**, then connect the stereo outputs. Choose a **Mode**, set **Mix**, and shape the space with **Decay**, **Size**, and **Tone**.

Raise **Shimmer** and choose an **Interval** for pitched tails. **Freeze** holds the late field; **Clear** empties it. Patch **Send** to **Return** and raise **Regen** to explore the external feedback loop.`,
  creator: 'Organic Ambiance',
  description: 'Four stereo spaces with shimmer, freeze and an explicit regeneration loop.',
  category: 'Effects',
  tags: ['reverb', 'stereo', 'shimmer', 'freeze', 'feedback'],
  hp: 18,
  label: 'halos',
  color: 'coal',
  finish: 'gilt',
  controls: halosPanel,
  nodes: [
    { id: 'space', type: 'diffuseReverb', x: 640, y: 40 },
    { id: 'pitch', type: 'pitchShift', params: { semitones: 0 }, x: 880, y: 40 },
    { id: 'control', type: 'firmware', code: halosControlCode, x: 40, y: 40 },
    { id: 'motion', type: 'firmware', code: halosMotionCode, x: 40, y: 280 },
    { id: 'modes', type: 'firmware', code: halosModeCode, x: 280, y: 280 },
    { id: 'mixing', type: 'firmware', code: halosMixCode, x: 1360, y: 40 },
    { id: 'shimmer_amount', type: 'gain', params: { gain: 0.25 }, x: 280, y: 40 },
    { id: 'regen_amount', type: 'gain', params: { gain: 0.25 }, x: 280, y: 160 },
    ...sides.flatMap((side, index): ModuleSpec['nodes'] => [
      {
        id: `return_${side}`,
        type: 'delay',
        params: { delayTime: 0 },
        x: 400,
        y: 480 + index * 100,
      },
      {
        id: `shade_${side}`,
        type: 'biquadFilter',
        params: { type: 'lowpass', frequency: 4000, Q: -3 },
        x: 1040,
        y: 40 + index * 140,
      },
      {
        id: `clean_${side}`,
        type: 'biquadFilter',
        params: { type: 'highpass', frequency: 80, Q: -3 },
        x: 1040,
        y: 340 + index * 140,
      },
      // These real DelayNodes break cycles in the Web Audio graph, including
      // external Send/Return loops. Worklet delay buffers alone cannot do that.
      {
        id: `guard_${side}`,
        type: 'delay',
        params: { delayTime: 0 },
        x: 1200,
        y: 40 + index * 140,
      },
      { id: `light_${side}`, type: 'gain', params: { gain: 6 }, x: 1360, y: 340 + index * 140 },
    ]),
  ],
  wires: [
    ['in_l', 'space.left'],
    ['in_r', 'space.right'],
    ['size', 'space.size'],
    ['size_cv', 'space.sizeCv'],
    ['decay', 'space.decay'],
    ['decay_cv', 'space.decayCv'],
    ['tone', 'space.tone'],
    ['tone_cv', 'space.toneCv'],
    ['pre_delay', 'space.preDelay'],
    ['diffusion', 'space.diffusion'],
    ['mode', 'space.mode'],
    ['shimmer', 'space.insert'],
    ['shimmer_cv', 'shimmer_amount.in'],
    ['shimmer_amount.out', 'space.insert'],
    ['regen', 'space.aux'],
    ['regen_cv', 'regen_amount.in'],
    ['regen_amount.out', 'space.aux'],
    ['freeze', 'control.in1'],
    ['freeze_gate', 'control.in2'],
    ['clear', 'control.in3'],
    ['clear_gate', 'control.in4'],
    ['interval', 'control.p1'],
    ['control.out1', 'space.freeze'],
    ['control.out2', 'space.clear'],
    ['control.out3', 'pitch.semitones'],
    ['space.held', 'freeze_lamp'],
    ['space.clearing', 'clear_lamp'],
    ['space.clearing', 'pitch.clear'],
    ['mode', 'modes.p1'],
    ['modes.out1', 'mode_room'],
    ['modes.out2', 'mode_plate'],
    ['modes.out3', 'mode_hall'],
    ['modes.out4', 'mode_cloud'],
    ['in_l', 'motion.in1'],
    ['in_r', 'motion.in2'],
    ['rate', 'motion.p1'],
    ['motion.out1', 'drift'],
    ['motion.out2', 'envelope'],
    ['in_l', 'mixing.in1'],
    ['in_r', 'mixing.in2'],
    ['space.outLeft', 'mixing.in3'],
    ['space.outRight', 'mixing.in4'],
    ['mix_cv', 'mixing.in5'],
    ['mix', 'mixing.p1'],
    ['width', 'mixing.p2'],
    ['mixing.out1', 'out_l'],
    ['mixing.out2', 'out_r'],
    ...sides.flatMap((side, index): ModuleSpec['wires'] => {
      const channel = index === 0 ? 'Left' : 'Right';
      const port = index === 0 ? 'left' : 'right';
      const wires: ModuleSpec['wires'] = [
        [`return_${side}`, `return_${side}.in`],
        [`return_${side}.out`, `space.aux${channel}`],
        [`space.tap${channel}`, `pitch.${port}`],
        [`pitch.out${channel}`, `shade_${side}.in`],
        ['shade', `shade_${side}.frequency`],
        [`shade_${side}.out`, `clean_${side}.in`],
        [`clean_${side}.out`, `guard_${side}.in`],
        [`guard_${side}.out`, `space.insert${channel}`],
        [`space.out${channel}`, `send_${side}`],
        [`space.out${channel}`, `light_${side}.in`],
      ];
      return wires.concat(
        halosPanel.flatMap((control): ModuleSpec['wires'] =>
          control.kind === 'led' && control.id.startsWith(`halo_${side}_light`)
            ? [[`light_${side}.out`, control.id]]
            : [],
        ),
      );
    }),
  ],
});
