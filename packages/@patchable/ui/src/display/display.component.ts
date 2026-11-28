import { combined, derived, type Grain } from '@grainular/grains';
import { $each, html } from '@grainular/nord';
import type { DisplayStyle, View } from '@patchable/spec';
import { controlSizes } from '../layout/control-sizes.js';
import { styleFor, viewDrawings } from './view-drawings.js';
import './display.component.css';

/** What is picked on a menu, and what is offered to it. */
type Choose = (item: string, value: string) => void;
type Offer = (item: string, file: File) => void;
type Handlers = { readonly onChoose: Choose; readonly onOffer: Offer };

type DisplayProps = {
  /** Told what is picked, while what is shown is a menu. */
  readonly onChoose?: Choose;
  /** Told of a file offered to a menu. */
  readonly onOffer?: Offer;
  /** What to show, which is nothing while nothing is wired or there is no power. */
  readonly view: Grain<View | undefined>;
  /** Where on the panel it sits, as `left` and `top`. */
  readonly style: Grain<string>;
  /** Its width; left out, enough for a short word. */
  readonly size: Grain<number | undefined>;
  /** Its height; left out, that of a line of text. */
  readonly height: Grain<number | undefined>;
  /** How it looks; left out, lit on glass. */
  readonly look: Grain<DisplayStyle | undefined>;
};

type Kind = View['kind'];

/** What is drawn: a kind of view, in a style. */
type Shown = `${DisplayStyle}:${Kind}`;

/** Draws one kind of view, and goes on drawing what comes of that kind. */
const drawn = (view: Grain<View | undefined>, handlers: Handlers) => (shown: Shown) => {
  // The two halves of the text it was made of, which the type cannot follow.
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  const [style, kind] = shown.split(':') as [DisplayStyle, Kind];
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  const draw = (viewDrawings[style][kind] ?? viewDrawings.glass[kind]) as (
    of: Grain<View>,
    handlers: Handlers,
  ) => ReturnType<typeof html>;
  let last: View;

  return draw(
    derived(view, (next) => {
      if (next?.kind === kind) last = next;

      return last;
    }),
    handlers,
  );
};

/**
 * A small screen centred on its place, and an outlet: it draws whatever it is
 * given, by the kind of that, in the style it has.
 */
export const Display = (props: DisplayProps) => {
  const { view, style, size, height, look } = props;
  const { onChoose = () => undefined, onOffer = () => undefined } = props;
  const placed = derived(combined([style, size, height]), ([at, wide, tall]) => {
    const width = wide || controlSizes.display;

    return `${at}; width: ${width}px; height: ${tall || controlSizes.displayHeight}px`;
  });
  // An unset choice is held as `''` once it has been through a select.
  const shown = derived(combined([view, look]), ([seen, chosen]): Shown[] =>
    seen ? [`${styleFor(chosen || 'glass', seen.kind)}:${seen.kind}`] : [],
  );
  const dressed = derived(
    combined([view, look]),
    ([seen, chosen]) => (seen ? styleFor(chosen || 'glass', seen.kind) : chosen) || 'glass',
  );

  return html`
    <div class="display" data-part="display" data-style="${dressed}" style="${placed}">
      ${$each(shown).$as(drawn(view, { onChoose, onOffer }))}
    </div>
  `;
};
