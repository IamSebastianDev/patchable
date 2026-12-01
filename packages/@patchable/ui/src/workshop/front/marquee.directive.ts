import type { WritableGrain } from '@grainular/grains';
import { createDirective } from '@grainular/nord';
import type { Editor, ModuleModel } from '@patchable/editor';
import { CLAIMED } from '../../canvas/claimed.js';
import { onPress } from '../../shared/on-press.js';
import { scaleOf } from '../../shared/scale-of.js';
import type { Box } from './marquee.component.js';

type MarqueeOptions = {
  readonly editor: Editor;
  readonly model: ModuleModel;
  readonly drawn: WritableGrain<Box | undefined>;
};

/** Below this, a press is a click that wobbled. */
const SLACK = 3;

type Edges = Pick<DOMRect, 'left' | 'top' | 'right' | 'bottom'>;

const touches = (a: Edges, b: Edges) =>
  a.left <= b.right && a.right >= b.left && a.top <= b.bottom && a.bottom >= b.top;

/**
 * Dragging from bare panel draws a rectangle, and what it touches is chosen, but
 * for what is locked. With Shift, Cmd or Ctrl that adds to what was chosen. A
 * mere click lets go of everything.
 */
export const marquee = ({ editor, model, drawn }: MarqueeOptions) =>
  createDirective<HTMLElement>((surface) => {
    const press = (down: PointerEvent) => {
      // A control or its handle is nearer than the surface, and has its own use.
      if (!(down.target instanceof Element) || down.target.closest(CLAIMED) !== surface) return;
      down.preventDefault();

      const { shiftKey, metaKey, ctrlKey } = down;
      const adds = shiftKey || metaKey || ctrlKey;
      const kept = adds ? editor.chosen() : [];

      const touched = (area: Edges) => {
        const ids = new Set(
          [...surface.querySelectorAll<HTMLElement>('[data-handle]')]
            .filter((handle) => touches(area, handle.getBoundingClientRect()))
            .map((handle) => handle.dataset['handle']),
        );

        return model.controls().filter((control) => ids.has(control.id()) && !control.locked());
      };

      let dragged = false;

      const move = ({ clientX, clientY }: PointerEvent) => {
        dragged ||= Math.hypot(clientX - down.clientX, clientY - down.clientY) >= SLACK;
        if (!dragged) return;

        const area = {
          left: Math.min(down.clientX, clientX),
          top: Math.min(down.clientY, clientY),
          right: Math.max(down.clientX, clientX),
          bottom: Math.max(down.clientY, clientY),
        };

        // Found on screen, drawn in the zoomed canvas.
        const origin = surface.getBoundingClientRect();
        const scale = scaleOf(surface);
        drawn.set({
          left: (area.left - origin.left) / scale,
          top: (area.top - origin.top) / scale,
          width: (area.right - area.left) / scale,
          height: (area.bottom - area.top) / scale,
        });
        editor.choose([...new Set([...kept, ...touched(area)])]);
      };

      const end = (up: PointerEvent) => {
        move(up);
        drawn.set(undefined);
        if (!dragged && !adds) editor.select(undefined);
      };

      return { move, end, cancel: () => drawn.set(undefined) };
    };

    return onPress(surface, { press });
  });
