import { derived, type Grain } from '@grainular/grains';
import { html } from '@grainular/nord';
import type { ControlModel } from '@patchable/editor';
import type { Point } from '../layout/point.js';
import { positionStyle } from '../layout/position-style.js';
import { markSize } from './mark-size.js';

type MarkProps = {
  readonly control: ControlModel;
  /** Where on the panel the part sits. */
  readonly at: Grain<Point>;
};

/**
 * A ring around a part, unseen until a page shows it. Drawn over the part rather
 * than on it, so that no control has to know it can be pointed out.
 */
export const Mark = ({ control, at }: MarkProps) => {
  const size = markSize(control);
  if (!size) return null;

  const { width, height } = size;
  const style = derived(
    positionStyle(at),
    (placed) => `${placed}; width: ${width}px; height: ${height}px`,
  );

  return html`<span class="catalog-mark" data-mark="${control.id}" style="${style}"></span>`;
};
