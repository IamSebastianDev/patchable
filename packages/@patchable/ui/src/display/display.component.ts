import { combined, derived, type Grain } from '@grainular/grains';
import { $each, html } from '@grainular/nord';
import type { View } from '@patchable/spec';
import { controlSizes } from '../layout/control-sizes.js';
import { viewDrawings } from './view-drawings.js';
import './display.component.css';

type DisplayProps = {
  /** What to show, which is nothing while nothing is wired or there is no power. */
  readonly view: Grain<View | undefined>;
  /** Where on the panel it sits, as `left` and `top`. */
  readonly style: Grain<string>;
  /** Its width; left out, enough for a short word. */
  readonly size: Grain<number | undefined>;
  /** Its height; left out, that of a line of text. */
  readonly height: Grain<number | undefined>;
};

type Kind = View['kind'];

/** Draws one kind of view, and goes on drawing what comes of that kind. */
const drawn = (view: Grain<View | undefined>) => (kind: Kind) => {
  // Only ever asked while the view is of this kind, which the type cannot follow.
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  const draw = viewDrawings[kind] as (of: Grain<View>) => ReturnType<typeof html>;
  let last: View;

  return draw(
    derived(view, (next) => {
      if (next?.kind === kind) last = next;

      return last;
    }),
  );
};

/**
 * A small dark screen centred on its place, and an outlet: it draws whatever it
 * is given, by the kind of that.
 */
export const Display = ({ view, style, size, height }: DisplayProps) => {
  const placed = derived(combined([style, size, height]), ([at, wide, tall]) => {
    const width = wide || controlSizes.display;

    return `${at}; width: ${width}px; height: ${tall || controlSizes.displayHeight}px`;
  });
  const kinds = derived(view, (shown): Kind[] => (shown ? [shown.kind] : []));

  return html`
    <div class="display" data-part="display" style="${placed}">
      ${$each(kinds).$as(drawn(view))}
    </div>
  `;
};
