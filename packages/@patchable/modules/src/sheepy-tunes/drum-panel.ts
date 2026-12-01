import type { Control } from '@patchable/spec';
import { sheep } from './sheep.js';
import { sheepy } from './sheepy-parts.js';

/** A control without its place, which the panel gives it, and what is printed under it. */
type Placed<Kind extends 'knob' | 'slider'> = Omit<
  Extract<Control, { kind: Kind }>,
  'kind' | 'x' | 'y' | 'size'
> & { readonly text: string };

type Jack = { readonly id: string; readonly text: string };

type Drum = {
  readonly title: string;
  readonly foot: string;
  /** The big drawing behind the big knob. */
  readonly art: readonly Control[];
  readonly face: Placed<'knob'>;
  /** The three small knobs: one above, then two side by side. */
  readonly knobs: readonly [Placed<'knob'>, Placed<'knob'>, Placed<'knob'>];
  readonly fader: Placed<'slider'>;
  /** The row of three jacks that move the sound. */
  readonly moves: readonly [Jack, Jack, Jack];
  readonly out: Jack;
  /** The heads of two small sheep between the knobs. */
  readonly heads: readonly ['dead' | 'stare' | 'wink', 'dizzy' | 'asleep' | 'three'];
};

const { felt, jack, decal } = sheepy;

/** The cog behind a small knob, or behind the output. */
const mug = (id: string, x: number, y: number, size: number) =>
  decal(id, x, y, { shape: 'mug', size });

/** A thick chalk path that ties parts together. */
const path = (id: string, x: number, y: number, width: number) =>
  decal(id, x, y, { shape: 'bar', size: width, height: 22 });

/** A ring around every jack. */
const rings = [
  [22, 52],
  [22, 296],
  [60, 296],
  [98, 296],
  [22, 334],
  [98, 334],
].map(([x, y], index) => decal(`ring${index + 1}`, x!, y!, { shape: 'ring', size: 30 }));

/** Where the small knobs stand, and what stands under them. */
const places = [
  { x: 30, y: 208, size: 30, name: 231 },
  { x: 22, y: 256, size: 24, name: 276 },
  { x: 66, y: 256, size: 24, name: 276 },
] as const;

/**
 * The panel every Sheepy drum shares, so that they sit side by side as one
 * family: struck from the top, shaped in the middle, patched at the bottom.
 */
export const drumPanel = (drum: Drum): Control[] => {
  const { title, foot, art, face, knobs, fader, moves, out, heads } = drum;
  const { text: faceText, ...big } = face;
  const { text: faderText, ...slider } = fader;
  const columns = [22, 60, 98];

  return [
    // The artwork first, which the hardware stands on.
    ...art,
    ...rings,
    mug('gear1', 30, 208, 37),
    mug('gear2', 22, 256, 30),
    mug('gear3', 66, 256, 30),
    mug('out_gear', 98, 334, 36),
    path('trig_path', 42, 52, 40),
    path('move_path', 60, 296, 76),
    path('out_path', 60, 334, 76),
    sheep({ id: 'sheep1', x: 66, y: 205, size: 0.9, turn: -12, face: heads[0] }),
    sheep({ id: 'sheep2', x: 44, y: 256, size: 0.7, turn: 14, face: heads[1], cheeky: true }),
    sheep({ id: 'sheep3', x: 11, y: 29, size: 0.75, turn: -18, face: 'asleep' }),
    sheep({ id: 'sheep4', x: 109, y: 28, size: 0.7, turn: 24, face: 'wink' }),

    {
      kind: 'knob',
      x: 60,
      y: 128,
      size: 44,
      color: 'graphite',
      cap: 'bone',
      style: 'skirted',
      ...big,
    },
    ...knobs.map((placed, index): Control => {
      const { text: _text, ...knob } = placed;
      const { x, y, size } = places[index]!;

      return { kind: 'knob', x, y, size, cap: index ? 'signal' : 'bone', ...knob };
    }),
    { kind: 'slider', x: 98, y: 226, size: 80, cap: 'signal', ...slider },
    { kind: 'button', id: 'bonk', x: 62, y: 52, size: 32, cap: 'signal' },
    { kind: 'led', id: 'lamp', x: 98, y: 52, color: 'signal' },

    jack('trig_in', 'in', 22, 52),
    ...moves.map(({ id }, index) => jack(id, 'in', columns[index]!, 296)),
    jack('gain_in', 'in', 22, 334),
    jack(out.id, 'out', 98, 334),

    {
      kind: 'label',
      id: 'title',
      x: 60,
      y: 12.5,
      text: title,
      size: 9,
      color: 'graphite',
      style: 'marker',
    },
    felt('trig_name', 'Trig', 22, 74, 5),
    felt('bonk_name', 'Bonk!', 62, 75, 6),
    felt('face_name', faceText, 60, 176, 6),
    ...knobs.map(({ id, text }, index) =>
      felt(`${id}_name`, text, places[index]!.x, places[index]!.name, 5),
    ),
    felt('fader_name', faderText, 98, 273.5, 5),
    ...moves.map(({ id, text }, index) => felt(`${id}_name`, text, columns[index]!, 314, 5)),
    felt('gain_name', 'Gain', 22, 353, 5),
    felt('out_name', out.text, 98, 356, 5),
    {
      kind: 'label',
      id: 'maker',
      x: 60,
      y: 366,
      text: foot,
      size: 7,
      color: 'signal',
      style: 'marker',
    },
  ];
};
