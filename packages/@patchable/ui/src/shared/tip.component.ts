import { grain } from '@grainular/grains';
import { html } from '@grainular/nord';
import { ControlHint } from './control-hint.component.js';
import { createFloating } from './create-floating.js';

type Props = {
  readonly name: string;
  readonly description?: string | undefined;
};

/** Always on: the setting for tooltips is the rack's, and an icon has no label of its own. */
const steady = createFloating(grain(true));

/** A hint that floats by an icon-only control, once the pointer has rested on it. */
export const Tip = ({ name, description }: Props) => html`
  <span class="control-popover" popover="manual" data-part="tip" ${steady}>
    ${ControlHint({ name: grain(name), description: grain(description) })}
  </span>
`;
