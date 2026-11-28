import type { NodeModel, PortModel } from '@patchable/editor';
import { CHIP } from './board-size.js';

/** A run of this many numbered ports or more shares a row. */
const RUN = 4;
/** Where the pins of a shared row start, after its name, and how far apart. */
const STRIP = { from: 34, pitch: 11 };

type Placed = readonly [
  PortModel,
  { readonly x: number; readonly y: number; readonly shared: boolean },
];

/** The middle of a row, from the top of the chip. */
const down = (row: number) => CHIP.header + (row + 0.5) * CHIP.row;

/** `step1` is step number 1; a name that does not end in a number is no part of a run. */
const numbered = ({ name }: PortModel) => /^(\D+)(\d+)$/.exec(name);

/** The runs counted from 1 without a gap, such as `step1` to `step8`, by what they share. */
const runsOf = (ports: readonly PortModel[]) => {
  const groups = Map.groupBy(
    ports.filter((port) => numbered(port)),
    (port) => numbered(port)![1]!,
  );

  return [...groups].filter(
    ([, run]) =>
      run.length >= RUN && run.every((port, index) => Number(numbered(port)![2]) === index + 1),
  );
};

/**
 * Where the ports of a node sit on its chip, from its top left corner. Inputs run
 * down the left edge and outputs down the right; a long run of numbered ones
 * shares a row below them, or a chip would be taller than a panel.
 */
export const chipPlaces = (node: NodeModel) => {
  const ports = Object.values(node.ports);
  const runs = runsOf(ports);
  const shared = new Set(runs.flatMap(([, run]) => run));
  const alone = ports.filter((port) => !shared.has(port));
  const column = (role: PortModel['role']) => alone.filter((port) => port.role === role);
  const tall = Math.max(column('source').length, column('target').length);

  const edges: Placed[] = (['source', 'target'] as const).flatMap((role) =>
    column(role).map((port, row): Placed => [
      port,
      { x: role === 'source' ? CHIP.width : 0, y: down(row), shared: false },
    ]),
  );
  const strips: Placed[] = runs.flatMap(([, run], index) =>
    run.map((port, along): Placed => [
      port,
      { x: STRIP.from + along * STRIP.pitch, y: down(tall + index), shared: true },
    ]),
  );

  return {
    ports: new Map([...edges, ...strips]),
    /** The names of the shared rows, and how far down each is. */
    rows: runs.map(([name], index) => ({ name, y: down(tall + index) })),
    height: CHIP.header + Math.max(tall + runs.length, 1) * CHIP.row + 4,
  };
};
