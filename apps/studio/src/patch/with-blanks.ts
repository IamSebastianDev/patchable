import { blank2Hp, grundtonBlanks } from '@patchable/modules';
import type { PatchModule } from '@patchable/rack';
import { type CaseSize, DEFAULT_HP, type ModuleSpec } from '@patchable/spec';
import { mounted } from './mounted.js';

type Options = {
  readonly size: CaseSize;
  readonly modules: readonly PatchModule[];
};

type Blank = { readonly spec: ModuleSpec; readonly x: number };

/** How wide a module is, as a spec that does not say is a standard one. */
const widthOf = ({ hp = DEFAULT_HP }: ModuleSpec) => hp;

/** The blanks there are, widest first, so that a gap is covered by as few as possible. */
const blanks = [...grundtonBlanks, blank2Hp].toSorted((a, b) => widthOf(b) - widthOf(a));

/** The blanks that cover a gap exactly, from where it starts: every width is even. */
const cover = (x: number, gap: number): readonly Blank[] => {
  const spec = blanks.find((blank) => widthOf(blank) <= gap);

  return spec ? [{ spec, x }, ...cover(x + widthOf(spec), gap - widthOf(spec))] : [];
};

/** Where a module begins and ends along its row. */
const spanOf = ({ at, spec }: PatchModule) => ({
  from: at?.x ?? 0,
  to: (at?.x ?? 0) + widthOf(spec),
});

/**
 * The blanks for one row: in each gap between its modules, and after the last one
 * up to the end of the case.
 */
const fillRow = (row: readonly PatchModule[], hp: number) => {
  const spans = row.map(spanOf).toSorted((a, b) => a.from - b.from);

  return [...spans, { from: hp, to: hp }].flatMap(({ from }, index) => {
    const end = spans[index - 1]?.to ?? 0;

    return cover(end, from - end);
  });
};

/**
 * The modules of a patch with every empty space in its case closed by blank
 * panels, so that a rack is a whole front and not a handful of modules on bare rails.
 */
export const withBlanks = ({ size, modules }: Options) => {
  const filling = Array.from({ length: size.rows }, (_, row) => ({
    row,
    blanks: fillRow(
      modules.filter(({ at }) => (at?.row ?? 0) === row),
      size.hp,
    ),
  })).flatMap(({ row, blanks: placed }) => placed.map((blank) => ({ ...blank, row })));

  return [
    ...modules,
    ...filling.map(({ spec, row, x }, index) => mounted({ id: `blank${index + 1}`, spec, row, x })),
  ];
};
