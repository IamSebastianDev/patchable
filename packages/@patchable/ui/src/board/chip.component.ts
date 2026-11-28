import { derived, type WritableGrain } from '@grainular/grains';
import { html } from '@grainular/nord';
import type { Editor, ModuleModel, NodeModel } from '@patchable/editor';
import { manifests, portNames } from '@patchable/nodes';
import type { ManifestRegistry } from '@patchable/spec';
import type { ModelLayout } from '../layout/layout-model.js';
import { chipHeight } from './chip-height.js';
import type { Point } from '../layout/point.js';
import { nodeLines } from '../snap/node-lines.js';
import type { Guides } from '../snap/snap.js';
import { createDragging } from '../workshop/create-dragging.js';
import { placeOf } from '../layout/place-of.js';
import { movable } from '../workshop/movable.directive.js';
import { CHIP } from './board-size.js';

type ChipProps = {
  readonly editor: Editor;
  readonly model: ModuleModel;
  readonly layout: ModelLayout;
  readonly node: NodeModel;
  readonly guides: WritableGrain<Guides>;
};

const registry: ManifestRegistry = manifests;

/** The board ends at its top and left edges. */
const within = ({ x, y }: Point) => ({ x: Math.max(0, x), y: Math.max(0, y) });

/** A node on the board, dragged by any part of it, with its ports by name. */
export const Chip = ({ editor, model, layout, node, guides }: ChipProps) => {
  const { chosen } = editor;
  const at = layout.nodeAt(node);
  const height = chipHeight(node);

  const dragging = createDragging({
    editor,
    item: node,
    at,
    placeOf: placeOf(layout),
    lines: () => nodeLines({ node, model, layout }),
    within,
    guides,
  });

  const style = derived(
    at,
    ({ x, y }) => `left: ${x}px; top: ${y}px; width: ${CHIP.width}px; height: ${height}px`,
  );

  // A node that runs code is the one to say what its ports are called.
  const standard = registry[node.type]?.code?.default ?? '';
  const names = derived(node.code, (code) => portNames(code ?? standard));

  // Ports are listed in two columns, each from the top.
  const ports = Object.values(node.ports);
  const rowOf = (index: number) => {
    const { role } = ports[index]!;
    return ports.slice(0, index).filter((port) => port.role === role).length;
  };

  return html`
    <div
      class="bg-chip data-[selected=true]:outline-accent data-[locked=true]:cursor-default absolute cursor-move touch-none rounded-sm data-[selected=true]:outline-2"
      data-chip="${node.id}"
      data-selected="${derived(chosen, (all) => all.includes(node))}"
      data-locked="${derived(node.locked, Boolean)}"
      style="${style}"
      ${movable(dragging)}
    >
      <div
        class="border-line h-5.5 truncate border-b px-2 text-label leading-5.5 font-bold uppercase"
        data-part="chip-name"
      >
        ${derived(node.id, (id) => `${id} · ${node.type}`)}
      </div>
      ${ports.map(
        (port, index) => html`
          <span
            class="text-muted data-[role=source]:right-2 data-[role=target]:left-2 pointer-events-none absolute max-w-1/2 -translate-y-1/2 truncate text-label"
            data-role="${port.role}"
            data-port="${port.name}"
            style="top: ${CHIP.header + (rowOf(index) + 0.5) * CHIP.row}px"
          >
            ${derived(names, (all) => all[port.name] ?? port.name)}
          </span>
        `,
      )}
    </div>
  `;
};
