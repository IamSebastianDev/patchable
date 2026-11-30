import { combined, derived, grain, type Grain } from '@grainular/grains';
import { html } from '@grainular/nord';
import type { Color } from '@patchable/spec';
import type { Point } from '../layout/point.js';
import { noDirective } from '../shared/no-directive.js';
import type { createSwing } from './create-swing.js';
import type { Ends } from './ends.js';
import { hang } from './hang.js';
import './cable.component.css';

type CableProps = {
  /** Where it is plugged in, or nowhere while there is no cable. */
  readonly ends: Grain<Ends | undefined>;
  readonly color: Grain<Color>;
  /** How much of it is seen, up to 1. */
  readonly opacity?: Grain<number>;
  /** How it runs between its ends; left out, it hangs. */
  readonly route?: (a: Ends['a'], b: Ends['b'], off: Point) => string;
  /** Lets it swing as its ends move; without it, it follows them stiffly. */
  readonly swing?: ReturnType<typeof createSwing>;
  readonly selected?: Grain<boolean>;
  /** Whether it steps back for what is pointed at. */
  readonly faded?: Grain<boolean>;
  /** Whether it is what is pointed at, and so to be seen whole. */
  readonly spotted?: Grain<boolean>;
  /** The input it is plugged into, by which it is found when clicked. */
  readonly input?: string;
};

/** A plug is drawn about its own middle and moved to its jack, or shrunk away. */
const plugAt = (ends: Grain<Ends | undefined>, end: keyof Ends) =>
  derived(ends, (current) =>
    current ? `translate(${current[end].x} ${current[end].y})` : 'scale(0)',
  );

/**
 * A line with a dot at either end. Each is a whole `<svg>`: everything in it has
 * to be written inside the same template to be parsed as SVG.
 */
export const Cable = (props: CableProps) => {
  const { ends, color, selected, faded, spotted, input, route = hang, swing } = props;
  const { opacity = grain(1) } = props;
  const { drift = grain<Point>({ x: 0, y: 0 }), swings = noDirective() } = swing ?? {};
  const path = derived(combined([ends, drift]), ([current, off]) =>
    current ? route(current.a, current.b, off) : '',
  );

  return html`
    <svg
      class="cable"
      data-color="${color}"
      data-selected="${selected ?? false}"
      data-faded="${faded ?? false}"
      data-spotted="${spotted ?? false}"
      style="${derived(opacity, (seen) => `--cable-opacity: ${seen}`)}"
      ${swings}
    >
      <path class="cable-hit" d="${path}" data-cable="${input ?? ''}"></path>
      <path class="cable-body" d="${path}" data-part="cable"></path>
      <circle class="plug" r="5.5" transform="${plugAt(ends, 'a')}" data-part="plug"></circle>
      <circle class="plug" r="5.5" transform="${plugAt(ends, 'b')}" data-part="plug"></circle>
    </svg>
  `;
};
