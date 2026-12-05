import type { Control } from '@patchable/spec';
import { kirieBox } from './box.js';
import { kirieLabel } from './label.js';
import { lettered } from './lettered.js';

/** The maker's mincho, for the name, its kana and the seal. */
const title = lettered('mincho');

/** Where the name and the type start. */
const MARGIN = 11;

type Header = {
  readonly name: string;
  readonly type: string;
  /**
   * How wide the two are as printed, in panel pixels. Labels are placed by their
   * middle, by hand, so these are what sets them flush left.
   */
  readonly widths: readonly [name: number, type: number];
  readonly kana: string;
  readonly seal: string;
  /** Of the name, smaller for a long one so that it clears the kana. */
  readonly size?: number;
};

/** Under the last of the kana, however many there are. */
const sealAt = (kana: string) => 30 + kana.length * 13;

/** The seal, a square of 16 about its middle, with its one character. */
const stamp = (y: number, mark: string): Control[] => [
  kirieBox({
    id: 'seal',
    corners: [
      [98, y - 8],
      [114, y - 8],
      [114, y + 8],
      [98, y + 8],
    ],
    radius: 3,
  }),
  title({ id: 'seal_mark', x: 106, y, text: mark, size: 11, color: 'chalk' }),
];

/**
 * What every Kirie panel of 8 HP has at its head: the name at the top left, and
 * the same word in kana running down the right with a red seal under it.
 */
export const kirieHeader = ({ name, type, widths, kana, seal, size = 22 }: Header): Control[] => [
  title({ id: 'title', x: MARGIN + widths[0] / 2, y: 26, text: name, size, color: 'coal' }),
  kirieLabel({ id: 'type', x: MARGIN + widths[1] / 2, y: 42, text: type, size: 7, color: 'coal' }),
  ...kana
    .split('')
    .map((text, index) =>
      title({ id: `kana${index + 1}`, x: 106, y: 24 + index * 13, text, size: 11, color: 'coal' }),
    ),
  ...stamp(sealAt(kana), seal),
];
