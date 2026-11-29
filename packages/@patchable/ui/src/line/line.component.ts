import { derived, type Grain } from '@grainular/grains';
import { html } from '@grainular/nord';
import type { Color } from '@patchable/spec';
import './line.component.css';

type LineProps = {
  /** The path, in panel pixels from its place. */
  readonly d: Grain<string>;
  readonly width: Grain<number | undefined>;
  readonly dashed: Grain<boolean | undefined>;
  readonly dotted: Grain<boolean | undefined>;
  readonly filled: Grain<boolean | undefined>;
  readonly color: Grain<Color | undefined>;
  /** Where on the panel it starts from, as `left` and `top`. */
  readonly style: Grain<string>;
};

/** A line printed behind everything else on the panel, and not there to the pointer. */
export const Line = ({ d, width, dashed, dotted, filled, color, style }: LineProps) => html`
  <svg
    class="line"
    width="1"
    height="1"
    style="${style}"
    data-color="${derived(color, (chosen) => chosen || 'art')}"
    data-tinted="${derived(color, (chosen) => Boolean(chosen))}"
    data-dashed="${derived(dashed, Boolean)}"
    data-dotted="${derived(dotted, Boolean)}"
    data-filled="${derived(filled, Boolean)}"
    data-part="line"
  >
    <path d="${d}" stroke-width="${derived(width, (chosen) => String(chosen ?? 1))}"></path>
  </svg>
`;
