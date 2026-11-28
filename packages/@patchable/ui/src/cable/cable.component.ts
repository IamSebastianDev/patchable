import { derived, type Grain } from '@grainular/grains';
import { html } from '@grainular/nord';
import type { Color } from '@patchable/spec';
import type { Ends } from './ends.js';
import { hang } from './hang.js';
import './cable.component.css';

type CableProps = {
  /** Where it is plugged in, or nowhere while there is no cable. */
  readonly ends: Grain<Ends | undefined>;
  readonly color: Grain<Color>;
  /** How it runs between its ends; left out, it hangs. */
  readonly route?: (a: Ends['a'], b: Ends['b']) => string;
  readonly selected?: Grain<boolean>;
  /** Whether it steps back for what is pointed at. */
  readonly faded?: Grain<boolean>;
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
export const Cable = ({ ends, color, selected, faded, input, route = hang }: CableProps) => {
  const path = derived(ends, (current) => (current ? route(current.a, current.b) : ''));

  return html`
    <svg
      class="cable"
      data-color="${color}"
      data-selected="${selected ?? false}"
      data-faded="${faded ?? false}"
    >
      <path class="cable-hit" d="${path}" data-cable="${input ?? ''}"></path>
      <path class="cable-body" d="${path}" data-part="cable"></path>
      <circle class="plug" r="5.5" transform="${plugAt(ends, 'a')}" data-part="plug"></circle>
      <circle class="plug" r="5.5" transform="${plugAt(ends, 'b')}" data-part="plug"></circle>
    </svg>
  `;
};
