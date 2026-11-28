import { DEFAULT_HP, isUtility, type CaseSize, type ModuleSpec, type Place } from '@patchable/spec';

/** Something that takes up room in a row. */
export type Occupant = {
  readonly id: string;
  readonly spec: Pick<ModuleSpec, 'hp' | 'height'>;
  readonly at: Place;
};

export const widthOf = ({ hp }: Pick<ModuleSpec, 'hp'>) => hp ?? DEFAULT_HP;

type Candidate = {
  readonly occupant: Occupant;
  readonly others: readonly Occupant[];
  readonly size: CaseSize;
};

/** Whether a row takes 1U modules. */
export const isUtilityRow = ({ utility }: CaseSize, row: number) => Boolean(utility?.includes(row));

/** Whether it lies inside the case, in a row of its height, overlapping nothing. */
export const fits = ({ occupant: { id, spec, at }, others, size }: Candidate) => {
  const { row, x } = at;
  const end = x + widthOf(spec);
  const inside = row >= 0 && row < size.rows && x >= 0 && end <= size.hp;
  const suits = isUtility(spec) === isUtilityRow(size, row);

  return (
    inside &&
    suits &&
    others.every(
      (other) =>
        other.id === id ||
        other.at.row !== row ||
        other.at.x >= end ||
        other.at.x + widthOf(other.spec) <= x,
    )
  );
};

type Search = {
  readonly spec: Pick<ModuleSpec, 'hp' | 'height'>;
  readonly others: readonly Occupant[];
  readonly size: CaseSize;
};

/**
 * The first room for a module, row by row from the left, among the rows of its
 * height. A case without such room gets another row rather than refusing.
 */
export const freePlace = ({ spec, others, size }: Search): Place => {
  const starts = (row: number) => [
    0,
    ...others.filter(({ at }) => at.row === row).map(({ at, spec: s }) => at.x + widthOf(s)),
  ];
  const places = Array.from({ length: size.rows }, (_, row) =>
    starts(row)
      .toSorted((a, b) => a - b)
      .map((x) => ({ row, x })),
  ).flat();
  const free = places.find((at) => fits({ occupant: { id: '', spec, at }, others, size }));

  return free ?? { row: size.rows, x: 0 };
};

type Wanted = Search & { readonly at: Place };

/**
 * Where a module goes that was asked for at a place: there, or as little to the
 * left as makes it fit and still cover the place, or nowhere.
 */
export const placeAt = ({ spec, at: { row, x }, others, size }: Wanted) =>
  Array.from({ length: widthOf(spec) }, (_, back) => ({ row, x: x - back })).find((at) =>
    fits({ occupant: { id: '', spec, at }, others, size }),
  );

/** The case as it is once a module stands at a place, with the row that may add. */
export const grownFor = (size: CaseSize, { row }: Place, spec: Pick<ModuleSpec, 'height'>) => {
  if (row < size.rows) return size;

  const utility = isUtility(spec) ? [...(size.utility ?? []), row] : size.utility;
  return { ...size, rows: row + 1, ...(utility && { utility }) };
};

/** A case of a number of rows, without utility rows that it no longer has. */
export const sized = ({ hp, rows, utility = [] }: CaseSize): CaseSize => {
  const kept = utility.filter((row) => row < rows);
  return { hp, rows, ...(kept.length > 0 && { utility: kept }) };
};

/** The smallest case that still holds everything where it is. */
export const smallestCase = (occupants: readonly Occupant[]): CaseSize => ({
  hp: Math.max(1, ...occupants.map(({ at, spec }) => at.x + widthOf(spec))),
  rows: Math.max(1, ...occupants.map(({ at }) => at.row + 1)),
});
