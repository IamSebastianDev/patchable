import { derived, type Grain } from '@grainular/grains';
import { html } from '@grainular/nord';
import type { Color, LabelStyle } from '@patchable/spec';
import './label.component.css';

type LabelProps = {
  readonly text: Grain<string>;
  /** A colour of its own, rather than the panel's lettering. */
  readonly color: Grain<Color | undefined>;
  readonly plate: Grain<boolean | undefined>;
  /** What it is stuck on with, rather than printed. */
  readonly look: Grain<LabelStyle | undefined>;
  /** Where it sits, how large and how far turned. */
  readonly style: Grain<string>;
};

/** Lettering printed on the panel, centred on its place. */
export const Label = ({ text, color, plate, look, style }: LabelProps) => html`
  <span
    class="label"
    data-color="${derived(color, (chosen) => chosen || 'theme')}"
    data-tinted="${derived(color, (chosen) => Boolean(chosen))}"
    data-plate="${derived(plate, (filled) => Boolean(filled))}"
    data-style="${derived(look, (chosen) => chosen || 'printed')}"
    data-part="label"
    style="${style}"
  >
    ${text}
  </span>
`;
