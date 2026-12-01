import { combined, derived, grain } from '@grainular/grains';
import { html } from '@grainular/nord';
import type { Editor } from '@patchable/editor';
import type { ModelLayout } from '../../layout/layout-model.js';
import { movable, type Drag } from '../movable.directive.js';
import type { Resizable } from './is-resizable.js';
import { sizeLimits } from './size-limits.js';

type ResizeGripProps = {
  readonly editor: Editor;
  readonly layout: ModelLayout;
  readonly control: Resizable;
};

/** Half the grip, which stays this far inside the panel's edges. */
const INSET = 6;

const within = (value: number, size: number) => Math.min(size - INSET, Math.max(INSET, value));

/** The height of what cannot be stretched, which nothing ever sets. */
const unstretched = grain<number | undefined>(undefined);

/**
 * The corner of the selected knob, slider, decal or picture, dragged to make it larger or
 * smaller. A decal is dragged a side at a time, or with Shift as a whole, keeping
 * its shape. As with moving, only letting go is a
 * change to undo.
 */
export const ResizeGrip = ({ editor, layout, control }: ResizeGripProps) => {
  const { selection, quietly } = editor;
  const { size, kind } = control;
  const limits = sizeLimits[kind];
  const { fallback, smallest, corner, growth } = limits;
  /** How tall it is where it does not say; left out, as tall as it is wide. */
  const flat = 'tall' in limits ? limits.tall : undefined;
  const height = 'height' in control ? control.height : undefined;

  const held = () => ({ side: size(), tall: height?.() });
  let from = held();

  const put = ({ side, tall }: ReturnType<typeof held>) => {
    size.set(side);
    height?.set(tall);
  };

  const length = (start: number | undefined, by: number) =>
    Math.max(smallest, Math.round((start || fallback) + by));

  // Both sides by one factor: that of whichever was dragged further, for its
  // length, and never so small that the shorter side drops out of reach.
  const scaled = (start: { side: number; tall: number }, to: { side: number; tall: number }) => {
    const across = to.side / start.side;
    const down = to.tall / start.tall;
    const dragged = Math.abs(across - 1) > Math.abs(down - 1) ? across : down;
    const factor = Math.max(dragged, smallest / Math.min(start.side, start.tall));

    return { side: Math.round(start.side * factor), tall: Math.round(start.tall * factor) };
  };

  const sized = ({ by, proportional }: Drag) => {
    if (!height) return { side: length(from.side, growth(by)), tall: undefined };

    // It grows from its middle, so twice as far as the corner is dragged.
    const start = { side: from.side || fallback, tall: from.tall || flat || from.side || fallback };
    const free = { side: length(start.side, by.x * 2), tall: length(start.tall, by.y * 2) };
    const { side, tall } = proportional ? scaled(start, free) : free;
    // The height it would have anyway needs not be said.
    return { side, tall: tall === (flat ?? side) ? undefined : tall };
  };

  const resizing = {
    onGrab: () => {
      from = held();
    },
    onDrag: (drag: Drag) => quietly(() => put(sized(drag))),
    onDrop: (drag: Drag | undefined) => {
      quietly(() => put(from));
      if (drag) put(sized(drag));
    },
  };

  // At the corner, or as near to it as the panel goes.
  const style = derived(
    combined([layout.controlAt(control), size, height ?? unstretched, layout.width, layout.height]),
    ([{ x, y }, side, tall, width, panel]) => {
      const across = side || fallback;
      const reach = { x: corner(across).x, y: corner(tall || flat || across).y };

      return `left: ${within(x + reach.x, width)}px; top: ${within(y + reach.y, panel)}px`;
    },
  );

  return html`
    <button
      type="button"
      class="border-accent bg-surface absolute z-10 size-3 -translate-x-1/2 -translate-y-1/2 cursor-nwse-resize touch-none rounded-sm border-2 p-0"
      title="Drag to resize"
      data-part="resize"
      hidden="${derived(
        combined([selection, control.locked]),
        ([current, locked]) => current !== control || locked,
      )}"
      style="${style}"
      ${movable(resizing)}
    ></button>
  `;
};
