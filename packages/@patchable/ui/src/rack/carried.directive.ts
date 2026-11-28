import { createDirective } from '@grainular/nord';
import type { CaseSize, Place } from '@patchable/spec';
import { HP } from '../layout/panel-size.js';
import { onPress } from '../shared/on-press.js';
import { scaleOf } from '../shared/scale-of.js';
import { caseGeometry } from './case-geometry.js';

type Options = {
  readonly at: () => Place;
  /** The case it is carried about in, whose rows differ in height. */
  readonly size: () => CaseSize;
  /** Asked for each place passed; the rack refuses those without room. */
  readonly onMove: (place: Place) => void;
};

/**
 * Carries a module about the case by any part of its panel that is not a control,
 * from one whole HP to the next.
 */
export const carried = ({ at, size, onMove }: Options) =>
  createDirective<HTMLElement>((slot) => {
    const press = (down: PointerEvent) => {
      const { target, clientX, clientY } = down;
      if (target instanceof Element && target.closest('button, label, input, select'))
        return undefined;

      down.preventDefault();
      const from = at();
      const scale = scaleOf(slot);
      const move = (next: PointerEvent) => {
        const { top, rowHeight, rowAt } = caseGeometry(size());
        // The row its middle has been carried into.
        const middle = top(from.row) + rowHeight(from.row) / 2;

        onMove({
          row: rowAt(middle + (next.clientY - clientY) / scale),
          x: from.x + Math.round((next.clientX - clientX) / scale / HP),
        });
      };

      return { move, end: move, cancel: () => onMove(from) };
    };

    return onPress(slot, { press });
  });
