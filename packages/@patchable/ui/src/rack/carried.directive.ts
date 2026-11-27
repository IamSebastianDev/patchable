import { createDirective } from '@grainular/nord';
import type { Place } from '@patchable/spec';
import { HP } from '../layout/panel-size.js';
import { onPress } from '../shared/on-press.js';
import { scaleOf } from '../shared/scale-of.js';
import { caseGeometry } from './case-geometry.js';

type Options = {
  readonly at: () => Place;
  /** Asked for each place passed; the rack refuses those without room. */
  readonly onMove: (place: Place) => void;
};

/**
 * Carries a module about the case by any part of its panel that is not a control,
 * from one whole HP to the next.
 */
export const carried = ({ at, onMove }: Options) =>
  createDirective<HTMLElement>((slot) => {
    const press = (down: PointerEvent) => {
      const { target, button, clientX, clientY } = down;
      if (button > 0 || (target instanceof Element && target.closest('button'))) return undefined;

      down.preventDefault();
      const from = at();
      const scale = scaleOf(slot);
      const move = (next: PointerEvent) =>
        onMove({
          row: from.row + Math.round((next.clientY - clientY) / scale / caseGeometry.pitch),
          x: from.x + Math.round((next.clientX - clientX) / scale / HP),
        });

      return { move, end: move, cancel: () => onMove(from) };
    };

    return onPress(slot, { press });
  });
