import { CHIP } from '../board/board-size.js';
import type { layoutBoard } from '../board/layout-board.js';
import { ownerOf } from '../board/owner-of.js';

type Board = Pick<ReturnType<typeof layoutBoard>, 'chips' | 'pins'>;

/** The left, middle and right of a chip; and its top and bottom. */
const columns = (x: number) => [x, x + CHIP.width / 2, x + CHIP.width];
const rows = (chip: Board['chips'][number]) => [chip.y, chip.y + chip.height];

/**
 * A node lines up with the edges and middles of other nodes. Its ports also line
 * up with other pins, which is what makes a wire run straight.
 */
export const nodeLines = (id: string, { chips, pins }: Board) => {
  const own = chips.find(({ node }) => node.id === id)!;
  const others = chips.filter((chip) => chip !== own);
  const heights = (mine: boolean) =>
    pins.filter(({ name }) => (ownerOf(name) === id) === mine).map(({ y }) => y);

  return {
    x: [{ moving: columns(own.x), targets: others.flatMap(({ x }) => columns(x)) }],
    y: [
      { moving: rows(own), targets: others.flatMap(rows) },
      { moving: heights(true), targets: heights(false) },
    ],
  };
};
