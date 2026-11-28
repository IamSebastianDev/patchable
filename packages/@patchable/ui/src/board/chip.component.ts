import { derived, type WritableGrain } from '@grainular/grains';
import { html } from '@grainular/nord';
import type { Editor, ModuleModel, NodeModel } from '@patchable/editor';
import type { ModelLayout } from '../layout/layout-model.js';
import { chipPlaces } from './chip-places.js';
import type { Point } from '../layout/point.js';
import { nodeLines } from '../snap/node-lines.js';
import type { Guides } from '../snap/snap.js';
import { createDragging } from '../workshop/create-dragging.js';
import { movable } from '../workshop/movable.directive.js';
import { CHIP } from './board-size.js';

type ChipProps = {
  readonly editor: Editor;
  readonly model: ModuleModel;
  readonly layout: ModelLayout;
  readonly node: NodeModel;
  readonly guides: WritableGrain<Guides>;
};

/** The board ends at its top and left edges. */
const within = ({ x, y }: Point) => ({ x: Math.max(0, x), y: Math.max(0, y) });

/** A node on the board, dragged by any part of it, with its ports by name. */
export const Chip = ({ editor, model, layout, node, guides }: ChipProps) => {
  const { selection, select } = editor;
  const at = layout.nodeAt(node);
  const { ports, rows, height } = chipPlaces(node);

  const dragging = createDragging({
    editor,
    item: node,
    at,
    lines: () => nodeLines({ node, model, layout }),
    within,
    guides,
    onGrab: () => select(node),
  });

  const style = derived(
    at,
    ({ x, y }) => `left: ${x}px; top: ${y}px; width: ${CHIP.width}px; height: ${height}px`,
  );

  // Those on the edges are named one by one; a shared row is named once.
  const edge = [...ports].filter(([, place]) => !place.shared);

  return html`
    <div
      class="bg-chip data-[selected=true]:outline-accent absolute cursor-move touch-none rounded-sm data-[selected=true]:outline-2"
      data-chip="${node.id}"
      data-selected="${derived(selection, (current) => current === node)}"
      style="${style}"
      ${movable(dragging)}
    >
      <div
        class="border-line h-5.5 truncate border-b px-2 text-label leading-5.5 font-bold uppercase"
        data-part="chip-name"
      >
        ${derived(node.id, (id) => `${id} · ${node.type}`)}
      </div>
      ${edge.map(
        ([port, { y }]) => html`
          <span
            class="text-muted data-[role=source]:right-2 data-[role=target]:left-2 pointer-events-none absolute -translate-y-1/2 text-label"
            data-role="${port.role}"
            style="top: ${y}px"
          >
            ${port.name}
          </span>
        `,
      )}
      ${rows.map(
        ({ name, y }) => html`
          <span
            class="text-muted pointer-events-none absolute left-1.5 -translate-y-1/2 text-label"
            style="top: ${y}px"
          >
            ${name}
          </span>
        `,
      )}
    </div>
  `;
};
