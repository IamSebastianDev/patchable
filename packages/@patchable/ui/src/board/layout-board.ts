import { manifests } from '@patchable/nodes';
import {
  createEndpointResolver,
  type ManifestRegistry,
  type ModuleNode,
  type ModuleSpec,
} from '@patchable/spec';
import { layoutControls } from '../layout/layout-controls.js';
import { PANEL_HEIGHT, panelWidth } from '../layout/panel-size.js';
import { CHIP } from './board-size.js';

const registry: ManifestRegistry = manifests;

const portsOf = (type: string) => {
  const { inputs, outputs } = registry[type]!;
  return { inputs: Object.keys(inputs), outputs: Object.keys(outputs) };
};

const heightOf = ({ type }: ModuleNode) => {
  const { inputs, outputs } = portsOf(type);
  return CHIP.header + Math.max(inputs.length, outputs.length, 1) * CHIP.row + 4;
};

/** Where chips the spec has not placed go: down a column, then into the next. */
const placeNodes = ({ nodes, hp }: ModuleSpec) => {
  const left = panelWidth(hp) + CHIP.margin;
  let next = { x: left, y: CHIP.gap };

  return nodes.map((node) => {
    const height = heightOf(node);
    if (next.y + height > PANEL_HEIGHT && next.y > CHIP.gap) {
      next = { x: next.x + CHIP.width + CHIP.margin, y: CHIP.gap };
    }
    const auto = next;
    next = { x: auto.x, y: auto.y + height + CHIP.gap };

    return { node, height, x: node.x ?? auto.x, y: node.y ?? auto.y };
  });
};

/**
 * The back of a module. Controls keep their places from the front, nodes stand
 * beside them, and every pin is something a wire can end on.
 */
export const layoutBoard = (spec: ModuleSpec) => {
  const resolve = createEndpointResolver({ spec, manifests });
  const chips = placeNodes(spec);
  const controls = layoutControls(spec);

  const controlPins = spec.controls.flatMap(({ id }) => {
    const endpoint = resolve(id);
    return endpoint ? [{ name: id, ...endpoint, ...controls.get(id)! }] : [];
  });

  const nodePins = chips.flatMap(({ node: { id, type }, x, y }) => {
    const { inputs, outputs } = portsOf(type);
    const side = (ports: string[], at: number) =>
      ports.map((port, index) => ({
        name: `${id}.${port}`,
        ...resolve(`${id}.${port}`)!,
        x: at,
        y: y + CHIP.header + (index + 0.5) * CHIP.row,
      }));

    return [...side(inputs, x), ...side(outputs, x + CHIP.width)];
  });

  const right = Math.max(panelWidth(spec.hp), ...chips.map(({ x }) => x + CHIP.width));
  const bottom = Math.max(PANEL_HEIGHT, ...chips.map(({ y, height }) => y + height + CHIP.gap));

  return {
    chips,
    pins: [...controlPins, ...nodePins],
    width: right + CHIP.margin,
    height: bottom,
  };
};

export type Pin = ReturnType<typeof layoutBoard>['pins'][number];
