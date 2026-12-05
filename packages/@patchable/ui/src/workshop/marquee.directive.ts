import type { WritableGrain } from '@grainular/grains';
import { createDirective } from '@grainular/nord';
import type { Editor } from '@patchable/editor';
import { CLAIMED } from '../canvas/claimed.js';
import { onPress } from '../shared/on-press.js';
import type { Box } from './marquee.component.js';

type MarqueeOptions = {
  readonly editor: Editor;
  readonly drawn: WritableGrain<Box | undefined>;
};

/** Below this, a press is a click that wobbled. */
const SLACK = 3;

type Edges = Pick<DOMRect, 'left' | 'top' | 'right' | 'bottom'>;

const touches = (a: Edges, b: Edges) =>
  a.left <= b.right && a.right >= b.left && a.top <= b.bottom && a.bottom >= b.top;

/** What a rectangle can choose on each side, and the attribute naming each. */
const sides = {
  front: { selector: '[data-handle]', name: 'handle', parts: 'controls' },
  back: { selector: '[data-chip]', name: 'chip', parts: 'nodes' },
} as const;

/**
 * Dragging from bare canvas or panel draws a rectangle, and what it touches is
 * chosen, with its group: controls on the front, nodes on the back. Locked ones are
 * not touched. With
 * Shift, Cmd or Ctrl that adds to what was chosen. A mere click lets go of
 * everything.
 */
export const marquee = ({ editor, drawn }: MarqueeOptions) =>
  createDirective<HTMLElement>((surface) => {
    const press = (down: PointerEvent) => {
      // What is pressed on has its own use for it.
      if (down.target instanceof Element && down.target.closest(CLAIMED)) return undefined;
      down.preventDefault();

      const { shiftKey, metaKey, ctrlKey } = down;
      const adds = shiftKey || metaKey || ctrlKey;
      const kept = adds ? editor.chosen() : [];
      const { selector, name, parts } = sides[editor.side()];

      const touched = (area: Edges) => {
        const ids = new Set(
          [...surface.querySelectorAll<HTMLElement>(selector)]
            .filter((found) => touches(area, found.getBoundingClientRect()))
            .map((found) => found.dataset[name]),
        );

        const all = editor.model()[parts]();
        return all.filter((part) => ids.has(part.id()) && !part.locked());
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

        const origin = surface.getBoundingClientRect();
        drawn.set({
          left: area.left - origin.left,
          top: area.top - origin.top,
          width: area.right - area.left,
          height: area.bottom - area.top,
        });
        editor.chooseWhole([...kept, ...touched(area)]);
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
