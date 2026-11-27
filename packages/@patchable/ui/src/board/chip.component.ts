import { derived } from '@grainular/grains';
import { html } from '@grainular/nord';
import { moveNode, type Editor } from '@patchable/editor';
import type { ModuleNode } from '@patchable/spec';
import type { Point } from '../layout/point.js';
import { movable } from '../workshop/movable.directive.js';
import { CHIP } from './board-size.js';
import type { Pin } from './layout-board.js';

type ChipProps = {
  readonly editor: Editor;
  readonly node: ModuleNode;
  readonly pins: readonly Pin[];
  readonly x: number;
  readonly y: number;
  readonly height: number;
};

/** A node on the board: its name to drag it by, and its ports by name. */
export const Chip = ({ editor, node: { id, type }, pins, x, y, height }: ChipProps) => {
  const { selection, select, draft } = editor;
  const selected = derived(selection, (current) => current?.part === 'node' && current.id === id);

  const onMove = (by: Point) =>
    draft.edit(moveNode({ id, x: Math.max(0, x + by.x), y: Math.max(0, y + by.y) }));

  const ports = pins.filter(({ name }) => name.startsWith(`${id}.`));

  return html`
    <div
      class="bg-chip data-[selected=true]:outline-accent absolute rounded-sm data-[selected=true]:outline-2"
      data-chip="${id}"
      data-selected="${selected}"
      style="left: ${x}px; top: ${y}px; width: ${CHIP.width}px; height: ${height}px"
    >
      <div
        class="border-line h-5.5 cursor-move touch-none truncate border-b px-2 text-label leading-5.5 font-bold uppercase"
        data-part="chip-name"
        data-moves="[data-chip]"
        ${movable({ onGrab: () => select({ part: 'node', id }), onMove })}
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
