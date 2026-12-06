import type { ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../../parts/with-parts.js';

/*
 * Two amplifiers. The gain of each is its CV times its amount, plus its offset;
 * with no CV patched the amount alone sets it. Curve goes from exponential to
 * linear.
 */
const code = `// @p1 Amount A
// @p2 Offset A
// @p3 Curve A
// @p4 Amount B
// @p5 Offset B
// @p6 Curve B
// @in1 In A
// @in2 CV A
// @in3 In B
// @in4 CV B
// @out1 Out A
// @out2 Out B
// @out3 Gain A
// @out4 Gain B
const gain = (side) => {
  const cv = patched[side * 2 + 1] ? inputs[side * 2 + 1] : 1;
  const v = Math.min(1.5, Math.max(0, cv * p[side * 3] + p[side * 3 + 1]));
  return v + (v * v * v - v) * (1 - p[side * 3 + 2]);
};

return () => {
  for (let side = 0; side < 2; side += 1) {
    const by = gain(side);
    out[side] = inputs[side * 2] * by;
    out[side + 2] = by;
  }
};
`;

const channels = [1, 2, 3, 4] as const;

const parts: PartTexts = Object.fromEntries(
  channels.flatMap((n): [string, readonly [string, string]][] => [
    [`amount${n}`, [`Gain ${n}`, 'How far CV opens it, or the gain itself with no CV.']],
    [`curve${n}`, [`Curve ${n}`, 'From exponential to linear.']],
    [`offset${n}`, [`Offset ${n}`, 'Added to the CV, to hold it open.']],
    [`in${n}`, [`In ${n}`, 'Audio or CV to amplify.']],
    [`cv${n}`, [`CV ${n}`, 'Opens the amplifier.']],
    [`out${n}`, [`Out ${n}`, n === 4 ? 'All four channels added together.' : 'Its channel alone.']],
  ]),
);

const label = (id: string, text: string, x: number, y: number, size = 8) =>
  ({ id, kind: 'label', text, x, y, size }) as const;

/** Where the knobs of a channel stand; its jacks are 38 below. */
const row = (n: number) => 52 + (n - 1) * 82;
/** Which of the two nodes a channel is on, and as which side of it. */
const placed = (n: number) => ({ node: n <= 2 ? 'low' : 'high', side: (n - 1) % 2 });
const caps = ['signal', 'teal', 'mustard', 'cobalt'] as const;

/** Four amplifiers, after Veils by Mutable Instruments. */
export const mists: ModuleSpec = withParts(parts)({
  id: 'Nada Instruments:Mists',
  name: 'Mists',
  manual: `## Getting started

Patch audio or CV into a numbered input and take its output onward. Set **Gain**, or patch an envelope to the matching CV input to control it.

Use **Curve** and **Offset** to shape the response. **Out 4** carries the mix of all four channels.`,
  creator: 'Nada Instruments',
  description: 'Four amplifiers for audio and CV, with a mix of all of them at the last output.',
  label: '',
  category: 'Amplifiers',
  tags: ['vca', 'amplifier', 'amp', 'mixer'],
  hp: 12,
  color: 'chalk',
  finish: 'porcelain',
  controls: [
    { id: 'rule', kind: 'line', dotted: true, x: 1.5, y: 20, d: 'M 0 0 L 177 0', width: 1.4 },
    { id: 'mark', kind: 'decal', shape: 'paisley', x: 51, y: 10, size: 12, turn: -12 },
    { ...label('title', 'mists', 75, 10, 15), style: 'deco' },
    { ...label('kind', 'amplifier', 115, 12, 9), style: 'deco' },
    { ...label('maker', 'Nada Instruments', 90, 372, 9), style: 'deco' },
    // A bank of mist between one channel and the next.
    ...[1, 2, 3].map((n): ModuleSpec['controls'][number] => ({
      id: `mist${n}`,
      kind: 'line',
      dotted: true,
      x: 12,
      y: row(n) + 56,
      d: 'M 0 0 C 26 -8 52 8 78 0 S 130 -8 156 0',
      width: 1,
    })),
    ...channels.flatMap((n): ModuleSpec['controls'] => {
      const y = row(n);

      return [
        {
          id: `plate${n}`,
          kind: 'decal',
          shape: 'square',
          x: 150,
          y: y + 38,
          size: 40,
          height: 32,
          rounding: 60,
          color: 'coal',
        },
        {
          id: `amount${n}`,
          kind: 'knob',
          x: 34,
          y,
          size: 30,
          min: 0,
          max: 1,
          default: 0.8,
          cap: caps[n - 1]!,
        },
        { id: `curve${n}`, kind: 'knob', x: 82, y, size: 20, min: 0, max: 1, default: 1 },
        { id: `offset${n}`, kind: 'knob', x: 118, y, size: 20, min: 0, max: 1, default: 0 },
        { id: `gain_lamp${n}`, kind: 'led', x: 144, y, size: 6, color: 'moss' },
        {
          id: `out_lamp${n}`,
          kind: 'led',
          behaviour: 'bipolar',
          x: 160,
          y,
          size: 6,
          color: 'moss',
          negative: 'signal',
        },
        label(`gain_name${n}`, 'gain', 34, y + 21),
        label(`curve_name${n}`, 'curve', 82, y + 16, 7),
        label(`offset_name${n}`, 'offset', 118, y + 16, 7),
        { id: `in${n}`, kind: 'jack', dir: 'in', x: 30, y: y + 38 },
        label(`in_name${n}`, 'in', 50, y + 38),
        { id: `cv${n}`, kind: 'jack', dir: 'in', x: 84, y: y + 38 },
        label(`cv_name${n}`, 'cv', 104, y + 38),
        label(`out_name${n}`, n === 4 ? 'mix' : 'out', 120, y + 38),
        { id: `out${n}`, kind: 'jack', dir: 'out', x: 150, y: y + 38 },
      ];
    }),
  ],
  nodes: [
    { id: 'low', type: 'firmware', code, x: 240, y: 20 },
    { id: 'high', type: 'firmware', code, x: 240, y: 200 },
  ],
  wires: channels
    .flatMap((n): ModuleSpec['wires'] => {
      const { node, side } = placed(n);
      const out = `${node}.out${side + 1}`;

      return [
        [`amount${n}`, `${node}.p${side * 3 + 1}`],
        [`offset${n}`, `${node}.p${side * 3 + 2}`],
        [`curve${n}`, `${node}.p${side * 3 + 3}`],
        [`in${n}`, `${node}.in${side * 2 + 1}`],
        [`cv${n}`, `${node}.in${side * 2 + 2}`],
        [`${node}.out${side + 3}`, `gain_lamp${n}`],
        [out, `out_lamp${n}`],
        // The last output carries them all.
        [out, 'out4'],
      ];
    })
    .concat(
      // The others carry their channel alone.
      [1, 2, 3].map((n) => [`${placed(n).node}.out${placed(n).side + 1}`, `out${n}`]),
    ),
});
