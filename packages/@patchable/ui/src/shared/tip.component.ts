import { grain } from '@grainular/grains';
import { html } from '@grainular/nord';
import { ControlHint } from './control-hint.component.js';
import { floating } from './floating.directive.js';

type Props = {
  readonly name: string;
  readonly description?: string | undefined;
};

/** A hint that floats by the control it is placed in, once the pointer has rested on it. */
export const Tip = ({ name, description }: Props) => html`
  <span class="control-popover" popover="manual" data-part="tip" ${floating}>
    ${ControlHint({ name: grain(name), description: grain(description) })}
  </span>
`;
