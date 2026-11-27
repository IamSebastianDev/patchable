import { derived } from '@grainular/grains';
import { html } from '@grainular/nord';
import { moveNode, type Editor } from '@patchable/editor';
import type { ModuleNode } from '@patchable/spec';
import { REACH } from '../snap/reach.js';
import { snap, type Lines } from '../snap/snap.js';
import { movable, type Drag } from '../workshop/movable.directive.js';
import { CHIP } from './board-size.js';
import type { Carrying } from '../shared/create-carrying.js';
import type { Pin } from './layout-board.js';

type ChipProps = {
  readonly editor: Editor;
  readonly node: ModuleNode;
  readonly pins: readonly Pin[];
  readonly carrying: Carrying;
  /** What this node can line up with. */
  readonly lines: { readonly x: Lines; readonly y: Lines };
  readonly x: number;
  readonly y: number;
  readonly height: number;
};

/** A node on the board, dragged by any part of it, with its ports by name. */
export const Chip = (props: ChipProps) => {
  const { editor, node, pins, carrying, lines, x, y, height } = props;
  const { id, type } = node;
  const { selection, select, draft } = editor;
  const selected = derived(selection, (current) => current?.part === 'node' && current.id === id);

  /** Where a drag ends up: lined up with what is close, and still on the board. */
  const placed = ({ by, scale, free }: Drag) => {
    // A reach of nothing is how snapping is held off.
    const snapped = snap({ ...lines, by, reach: free ? -1 : REACH / scale });

    // The board ends at its top and left edges.
    return {
      by: { x: Math.max(-x, snapped.by.x), y: Math.max(-y, snapped.by.y) },
      guides: snapped.guides,
    };
  };

  const onDrag = (drag: Drag) => carrying.carry({ id, ...placed(drag) });
  const onDrop = (drag: Drag | undefined) => {
    carrying.carry(undefined);
    if (!drag) return;

    const { by } = placed(drag);
    draft.edit(moveNode({ id, x: x + by.x, y: y + by.y }));
  };

  const style = carrying.follow(() => {
    const at = carrying.shift(id, { x, y });
    return `left: ${at.x}px; top: ${at.y}px; width: ${CHIP.width}px; height: ${height}px`;
  });

  const ports = pins.filter(({ name }) => name.startsWith(`${id}.`));

  return html`
    <div
      class="bg-chip data-[selected=true]:outline-accent absolute cursor-move touch-none rounded-sm data-[selected=true]:outline-2"
      data-chip="${id}"
      data-selected="${selected}"
      style="${style}"
      ${movable({ onGrab: () => select({ part: 'node', id }), onDrag, onDrop })}
    >
      <div
        class="border-line h-5.5 truncate border-b px-2 text-label leading-5.5 font-bold uppercase"
        data-part="chip-name"
      >
        ${id} · ${type}
      </div>
      ${ports.map(
        (pin) => html`
          <span
            class="text-muted data-[role=source]:right-2 data-[role=target]:left-2 pointer-events-none absolute -translate-y-1/2 text-label"
            data-role="${pin.role}"
            style="top: ${pin.y - y}px"
          >
            ${pin.name.slice(id.length + 1)}
          </span>
        `,
      )}
    </div>
  `;
};
