import type { Control } from '@patchable/spec';

/*
 * What every Kirie panel of 8 HP shares: the name at the top left, the same word
 * in kana running down the right with a red seal under it, and the maker at the
 * foot.
 */

/** A line of lettering in the maker's mincho. */
export const kirieLabel = (control: Omit<Extract<Control, { kind: 'label' }>, 'kind' | 'style'>) =>
  ({ kind: 'label', style: 'mincho', ...control }) as const;

type Header = {
  readonly name: string;
  readonly type: string;
  readonly kana: string;
  readonly seal: string;
};

export const kirieHeader = ({ name, type, kana, seal }: Header): Control[] => [
  kirieLabel({ id: 'title', x: 45, y: 26, text: name, size: 22, color: 'coal' }),
  kirieLabel({ id: 'type', x: 40, y: 42, text: type, size: 7, color: 'coal' }),
  ...kana
    .split('')
    .map((text, index) =>
      kirieLabel({
        id: `kana${index + 1}`,
        x: 106,
        y: 24 + index * 13,
        text,
        size: 11,
        color: 'coal',
      }),
    ),
  { kind: 'decal', id: 'seal', shape: 'square', x: 106, y: 82, size: 16, color: 'vermilion' },
  kirieLabel({ id: 'seal_mark', x: 106, y: 82, text: seal, size: 11, color: 'chalk' }),
];

export const kirieMaker = kirieLabel({
  id: 'maker',
  x: 60,
  y: 372,
  text: 'KIRIE',
  size: 7,
  color: 'chalk',
});
