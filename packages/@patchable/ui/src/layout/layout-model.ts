import { combined, derived, flattened, type Grain } from '@grainular/grains';
import type { ControlModel, EndModel, ModuleModel, NodeModel } from '@patchable/editor';
import { CHIP } from '../board/board-size.js';
import { chipHeight } from '../board/chip-height.js';
import { layoutControls } from './layout-controls.js';
import { DEFAULT_HP, PANEL_HEIGHT, panelHeight, panelWidth } from './panel-size.js';
import type { Point } from './point.js';

/** Down a column, then into the next. */
const stackNodes = (nodes: readonly NodeModel[], left: number, bottom: number) => {
  let next = { x: left, y: CHIP.gap };

  return new Map(
    nodes.map((node) => {
      const height = chipHeight(node);
      if (next.y + height > bottom && next.y > CHIP.gap) {
        next = { x: next.x + CHIP.width + CHIP.margin, y: CHIP.gap };
      }
      const here = next;
      next = { x: here.x, y: here.y + height + CHIP.gap };

      return [node, here] as const;
    }),
  );
};

/** A place of its own where there is one, and the automatic one otherwise. */
const ownOrAuto = <T>(item: T & Pick<NodeModel, 'x' | 'y'>, auto: Grain<Map<T, Point>>) =>
  derived(combined([auto, item.x, item.y]), ([places, x, y]) => {
    const fallback = places.get(item) ?? { x: 0, y: 0 };
    return { x: x ?? fallback.x, y: y ?? fallback.y };
  });

/**
 * Where everything in a model is, as grains. Automatic places depend only on
 * what there is; a place of its own overrides them, so moving one thing touches
 * nothing but what follows that thing.
 */
export const layoutModel = (model: ModuleModel) => {
  const width = derived(model.hp, (hp) => panelWidth(hp || DEFAULT_HP));
  const height = derived(model.height, panelHeight);

  const places = combined([model.controls, model.hp, model.height]);
  const autoControls = derived(places, ([controls, hp, tall]) => {
    const placed = layoutControls({
      hp: hp || DEFAULT_HP,
      height: tall || undefined,
      controls: controls.map(({ kind }, index) => ({ id: String(index), kind })),
    });

    return new Map(controls.map((control, index) => [control, placed.get(String(index))!]));
  });

  // The board is never so low that chips could not be stacked on it.
  const autoNodes = derived(combined([model.nodes, width]), ([nodes, panel]) =>
    stackNodes(nodes, panel + CHIP.margin, PANEL_HEIGHT),
  );

  const controlAt = (control: ControlModel) => ownOrAuto<ControlModel>(control, autoControls);
  const nodeAt = (node: NodeModel) => ownOrAuto<NodeModel>(node, autoNodes);

  /** Where a wire ends: on a control, or on a port at the edge of a chip. */
  const endAt = (end: EndModel): Grain<Point> => {
    if (!('node' in end)) return controlAt(end);

    const { node, role } = end;
    const row = Object.values(node.ports)
      .filter((port) => port.role === role)
      .indexOf(end);

    return derived(nodeAt(node), ({ x, y }) => ({
      x: x + (role === 'source' ? CHIP.width : 0),
      y: y + CHIP.header + (row + 0.5) * CHIP.row,
    }));
  };

  // The board grows with the nodes on it.
  const chips = flattened(derived(model.nodes, (nodes) => combined(nodes.map(nodeAt))));
  const size = derived(
    combined([chips, width, model.nodes, height]),
    ([points, panel, nodes, tall]) => ({
      width: Math.max(panel, ...points.map(({ x }) => x + CHIP.width)) + CHIP.margin,
      height: Math.max(
        tall,
        ...points.map(({ y }, index) => y + chipHeight(nodes[index]!) + CHIP.gap),
      ),
    }),
  );

  return { width, height, size, controlAt, nodeAt, endAt };
};

export type ModelLayout = ReturnType<typeof layoutModel>;
