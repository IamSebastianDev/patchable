import { isWired, type ModuleModel, type NodeModel } from '@patchable/editor';
import { CHIP } from '../board/board-size.js';
import type { ModelLayout } from '../layout/layout-model.js';
import { chipHeight } from '../board/chip-height.js';

type Options = {
  readonly node: NodeModel;
  readonly model: ModuleModel;
  readonly layout: ModelLayout;
};

/** The left, middle and right of a chip. */
const columns = (x: number) => [x, x + CHIP.width / 2, x + CHIP.width];

/**
 * A node lines up with the edges and middles of other nodes. Its ports also line
 * up with other pins, which is what makes a wire run straight.
 */
export const nodeLines = ({ node, model, layout }: Options) => {
  const others = model.nodes().filter((other) => other !== node);
  const rows = (chip: NodeModel) => {
    const { y } = layout.nodeAt(chip)();
    return [y, y + chipHeight(chip)];
  };
  const heights = (ends: Parameters<ModelLayout['endAt']>[0][]) =>
    ends.map((end) => layout.endAt(end)().y);

  return {
    x: [
      {
        moving: columns(layout.nodeAt(node)().x),
        targets: others.flatMap((other) => columns(layout.nodeAt(other)().x)),
      },
    ],
    y: [
      { moving: rows(node), targets: others.flatMap(rows) },
      {
        moving: heights(Object.values(node.ports)),
        targets: heights([
          ...model.controls().filter(isWired),
          ...others.flatMap((other) => Object.values(other.ports)),
        ]),
      },
    ],
  };
};
