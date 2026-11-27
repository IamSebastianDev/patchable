import { derived } from '@grainular/grains';
import { html } from '@grainular/nord';
import { moveNode, type Editor } from '@patchable/editor';
import type { ModuleNode } from '@patchable/spec';
import type { Point } from '../layout/point.js';
import { movable } from '../workshop/movable.directive.js';
import { CHIP } from './board-size.js';
import type { Carrying } from '../shared/create-carrying.js';
import type { Pin } from './layout-board.js';

type ChipProps = {
  readonly editor: Editor;
  readonly node: ModuleNode;
  readonly pins: readonly Pin[];
  readonly carrying: Carrying;
  readonly x: number;
  readonly y: number;
  readonly height: number;
};

/** A node on the board, dragged by any part of it, with its ports by name. */
export const Chip = (props: ChipProps) => {
  const { editor, node, pins, carrying, x, y, height } = props;
  const { id, type } = node;
  const { selection, select, draft } = editor;
  const selected = derived(selection, (current) => current?.part === 'node' && current.id === id);

  // The board ends at its top and left edges, while dragging as on release.
  const within = (by: Point) => ({ x: Math.max(-x, by.x), y: Math.max(-y, by.y) });

  const onDrag = (by: Point) => carrying.carry({ id, by: within(by) });
  const onDrop = (by: Point | undefined) => {
    carrying.carry(undefined);
    if (!by) return;

    const moved = within(by);
    draft.edit(moveNode({ id, x: x + moved.x, y: y + moved.y }));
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
