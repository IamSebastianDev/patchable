import type { Wiring } from '@patchable/spec';

type Unit = {
  readonly id: string;
  readonly headers: number;
  readonly capacity: number;
};

type Options = {
  readonly units: readonly Unit[];
  /** The modules that need power, by id. */
  readonly ids: readonly string[];
  /** How many mA a module draws. */
  readonly draw: (id: string) => number;
  readonly wired: Wiring;
  /** Whether whatever is not plugged in is given a free header. */
  readonly auto: boolean;
};

/**
 * What is in each header of each supply. Modules stay where they are for as long
 * as there is such a module and such a header; one that is waiting goes to the
 * supply with the most to spare.
 */
export const plugIn = ({ units, ids, draw, wired, auto }: Options): Wiring => {
  const taken = new Set<string>();
  const stays = (id: string) => {
    if (!ids.includes(id) || taken.has(id)) return '';
    taken.add(id);
    return id;
  };
  const kept: Wiring = Object.fromEntries(
    units.map(({ id, headers }) => [
      id,
      Array.from({ length: headers }, (_, header) => stays(wired[id]?.[header] ?? '')),
    ]),
  );
  if (!auto) return kept;

  return ids
    .filter((id) => !taken.has(id))
    .reduce(
      (wiring, id) => {
        const spare = (unit: Unit) =>
          wiring[unit.id]!.filter(Boolean).reduce((left, fed) => left - draw(fed), unit.capacity);
        const [roomiest] = units
          .filter((unit) => wiring[unit.id]!.includes(''))
          .toSorted((a, b) => spare(b) - spare(a));
        if (!roomiest) return wiring;

        const headers = wiring[roomiest.id]!;
        return Object.assign(wiring, { [roomiest.id]: headers.with(headers.indexOf(''), id) });
      },
      { ...kept },
    );
};
