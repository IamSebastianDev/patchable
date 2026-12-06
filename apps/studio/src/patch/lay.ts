import { blank2Hp, grundtonBlanks } from '@patchable/modules';
import type { PatchModule } from '@patchable/rack';
import { DEFAULT_HP, type ModuleSpec } from '@patchable/spec';
import { mounted } from './mounted.js';

/** What goes along a row: a module, or a gap of so many HP that is left blank on purpose. */
type Part = PatchModule | number;

/** How wide a module is, as a spec that does not say is a standard one. */
const widthOf = ({ hp = DEFAULT_HP }: ModuleSpec) => hp;

/** The blanks there are, widest first, so that a gap is covered by as few as possible. */
const blanks = [...grundtonBlanks, blank2Hp].toSorted((a, b) => widthOf(b) - widthOf(a));

/** The blanks that close a gap exactly, from where it starts: every width is even. */
const cover = (
  x: number,
  gap: number,
): readonly { readonly spec: ModuleSpec; readonly x: number }[] => {
  const spec = blanks.find((blank) => widthOf(blank) <= gap);

  return spec ? [{ spec, x }, ...cover(x + widthOf(spec), gap - widthOf(spec))] : [];
};

/** The blank panels that close a gap in a row. */
const closed = (row: number, from: number, gap: number) =>
  cover(from, gap).map(({ spec, x }) =>
    Object.assign(mounted({ id: `blank${row}_${x}`, spec }), { at: { row, x } }),
  );

/**
 * One row of a case, from its left: modules side by side, and between them a
 * number for a gap that is closed with blank panels. Where the gaps are is part
 * of the design: they set the groups of a patch apart, and they are what makes
 * the rows the same width.
 */
export const lay = (row: number, parts: readonly Part[]) =>
  parts.reduce(
    ({ x, placed }, part) =>
      typeof part === 'number'
        ? { x: x + part, placed: [...placed, ...closed(row, x, part)] }
        : { x: x + widthOf(part.spec), placed: [...placed, { ...part, at: { row, x } }] },
    { x: 0, placed: [] as readonly PatchModule[] },
  ).placed;
