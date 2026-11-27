import { combined, derived, flattened, type Grain } from '@grainular/grains';
import type { ControlModel, EndModel, ModuleModel, NodeModel } from '@patchable/editor';
import { CHIP } from '../board/board-size.js';
import { layoutControls } from './layout-controls.js';
import { DEFAULT_HP, PANEL_HEIGHT, panelWidth } from './panel-size.js';
import type { Point } from './point.js';

export const chipHeight = ({ ports }: NodeModel) => {
  const sources = Object.values(ports).filter(({ role }) => role === 'source').length;
  const targets = Object.values(ports).length - sources;

  return CHIP.header + Math.max(sources, targets, 1) * CHIP.row + 4;
};

/** Down a column, then into the next. */
const stackNodes = (nodes: readonly NodeModel[], left: number) => {
  let next = { x: left, y: CHIP.gap };

  return new Map(
    nodes.map((node) => {
      const height = chipHeight(node);
      if (next.y + height > PANEL_HEIGHT && next.y > CHIP.gap) {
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

  const autoControls = derived(combined([model.controls, model.hp]), ([controls, hp]) => {
    const placed = layoutControls({
      hp: hp || DEFAULT_HP,
      controls: controls.map(({ kind }, index) => ({ id: String(index), kind })),
    });

    return new Map(controls.map((control, index) => [control, placed.get(String(index))!]));
  });

  const autoNodes = derived(combined([model.nodes, width]), ([nodes, panel]) =>
    stackNodes(nodes, panel + CHIP.margin),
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
  const places = flattened(derived(model.nodes, (nodes) => combined(nodes.map(nodeAt))));
  const size = derived(combined([places, width, model.nodes]), ([points, panel, nodes]) => ({
    width: Math.max(panel, ...points.map(({ x }) => x + CHIP.width)) + CHIP.margin,
    height: Math.max(
      PANEL_HEIGHT,
      ...points.map(({ y }, index) => y + chipHeight(nodes[index]!) + CHIP.gap),
    ),
  }));

  return { width, size, controlAt, nodeAt, endAt };
};

export type ModelLayout = ReturnType<typeof layoutModel>;
