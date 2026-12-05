import type { Control } from '@patchable/spec';

/*
 * What every Kirie panel of 8 HP shares: the name at the top left, the same word
 * in kana running down the right with a red seal under it, and the maker at the
 * foot.
 */

type Lettering = Omit<Extract<Control, { kind: 'label' }>, 'kind' | 'style'>;

const lettered = (style: 'mincho' | 'poster') => (control: Lettering) =>
  ({ kind: 'label', style, ...control }) as const;

/** The maker's mincho, for the name, its kana and the seal. */
const kirieTitle = lettered('mincho');

/** Capitals, for everything that is read while patching. */
export const kirieLabel = lettered('poster');

/** Where the name and the type start. */
const MARGIN = 11;

type Header = {
  readonly name: string;
  readonly type: string;
  /**
   * How wide the two are as printed, in panel pixels. Labels are placed by their
   * middle, so these are what sets them flush left.
   */
  readonly widths: readonly [name: number, type: number];
  readonly kana: string;
  readonly seal: string;
  /** Of the name, smaller for a long one so that it clears the kana. */
  readonly size?: number;
};

/** Under the last of the kana, however many there are. */
const sealAt = (kana: string) => 30 + kana.length * 13;

export const kirieHeader = ({ name, type, widths, kana, seal, size = 22 }: Header): Control[] => [
  kirieTitle({
    id: 'title',
    x: MARGIN + widths[0] / 2,
    y: 26,
    text: name,
    size,
    color: 'coal',
  }),
  kirieLabel({ id: 'type', x: MARGIN + widths[1] / 2, y: 42, text: type, size: 7, color: 'coal' }),
  ...kana.split('').map((text, index) =>
    kirieTitle({
      id: `kana${index + 1}`,
      x: 106,
      y: 24 + index * 13,
      text,
      size: 11,
      color: 'coal',
    }),
  ),
  {
    kind: 'decal',
    id: 'seal',
    shape: 'square',
    x: 106,
    y: sealAt(kana),
    size: 16,
    color: 'vermilion',
  },
  kirieTitle({ id: 'seal_mark', x: 106, y: sealAt(kana), text: seal, size: 11, color: 'chalk' }),
];

export const kirieMaker = kirieLabel({
  id: 'maker',
  x: 60,
  y: 372,
  text: 'KIRIE',
  size: 7,
  color: 'chalk',
});
