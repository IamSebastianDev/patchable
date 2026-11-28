import { combined, type Grain, type WritableGrain } from '@grainular/grains';
import { createDirective } from '@grainular/nord';
import type { ValueFormat } from '@patchable/spec';
import type { Range } from '../knob/create-turning.js';
import { formatValue } from './format-value.js';
import { parseValue } from './parse-value.js';

type Options = {
  readonly value: WritableGrain<number>;
  readonly range: Grain<Range>;
  readonly format: Grain<ValueFormat | undefined>;
};

/** Long enough to cross from the control to its value. */
const LINGER = 200;
/** Between the control and its value, in pixels. */
const GAP = 4;

/**
 * Opens a popover by its parent while that is pointed at or holds the focus, and
 * keeps the field in it and the value in step.
 */
export const valuePopover = ({ value, range, format }: Options) =>
  createDirective<HTMLElement>((box) => {
    const lifetime = new AbortController();
    const { signal } = lifetime;
    const field = box.querySelector('input')!;
    let pointed = false;
    let frame = 0;
    let leaving: ReturnType<typeof setTimeout> | undefined;

    const print = () => {
      field.value = formatValue(value(), format() || undefined);
      field.size = Math.max(3, field.value.length);
    };

    // Followed from frame to frame, as the control can be carried or zoomed away.
    const follow = () => {
      const anchor = box.parentElement!;
      if (!anchor.checkVisibility()) return box.hidePopover();

      const { left, width, top, bottom } = anchor.getBoundingClientRect();
      const below = bottom + GAP;
      const fits = below + box.offsetHeight <= window.innerHeight;
      box.style.left = `${left + width / 2}px`;
      box.style.top = `${fits ? below : top - GAP - box.offsetHeight}px`;
      frame = requestAnimationFrame(follow);
    };

    const show = () => {
      clearTimeout(leaving);
      if (!box.isConnected || box.matches(':popover-open')) return;

      box.showPopover();
      follow();
    };
    const hide = () => {
      cancelAnimationFrame(frame);
      if (box.isConnected && box.matches(':popover-open')) box.hidePopover();
    };
    const leave = () => {
      clearTimeout(leaving);
      leaving = setTimeout(() => {
        if (!pointed && !box.parentElement?.matches(':focus-within')) hide();
      }, LINGER);
    };

    // A field left holding something else than a value gets the value back.
    const take = () => {
      const { min, max } = range();
      const current = value();
      const typed = parseValue({ text: field.value, format: format() || undefined, current });

      if (typed !== undefined) {
        const within = Math.min(Math.max(min, max), Math.max(Math.min(min, max), typed));
        value.set(range().whole ? Math.round(within) : within);
      }
      print();
    };
    const keys = (event: KeyboardEvent) => {
      if (event.key !== 'Enter' && event.key !== 'Escape') return;

      event.stopPropagation();
      if (event.key === 'Escape') print();
      field.blur();
    };

    const followed = combined([value, format]).subscribe(() => {
      if (document.activeElement !== field) print();
    });
    print();

    field.addEventListener('focus', () => field.select(), { signal });
    field.addEventListener('change', take, { signal });
    field.addEventListener('keydown', keys, { signal });

    // Only once it is in the page does it have a parent to listen to.
    queueMicrotask(() => {
      const anchor = box.parentElement;
      if (!anchor || signal.aborted) return;

      const enter = () => {
        pointed = true;
        show();
      };
      const left = () => {
        pointed = false;
        leave();
      };
      anchor.addEventListener('pointerenter', enter, { signal });
      anchor.addEventListener('pointerleave', left, { signal });
      anchor.addEventListener('focusin', show, { signal });
      anchor.addEventListener('focusout', leave, { signal });
    });

    return () => {
      followed();
      clearTimeout(leaving);
      hide();
      lifetime.abort();
    };
  });
