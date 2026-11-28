import { combined, derived, type Grain } from '@grainular/grains';
import { html } from '@grainular/nord';
import './display.component.css';

type DisplayProps = {
  /** What it reads. */
  readonly text: Grain<string>;
  /** Where on the panel it sits, as `left` and `top`. */
  readonly style: Grain<string>;
  /** Its width; left out, enough for a short word. */
  readonly size: Grain<number | undefined>;
};

/** A line of text on a small dark screen, centred on its place. */
export const Display = ({ text, style, size }: DisplayProps) => html`
  <output
    class="display text-label"
    data-part="display"
    style="${derived(combined([style, size]), ([at, wide]) => `${at}; width: ${wide || 56}px`)}"
  >
    ${text}
  </output>
`;
