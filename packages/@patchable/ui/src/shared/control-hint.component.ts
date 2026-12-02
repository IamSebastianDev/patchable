import type { Grain } from '@grainular/grains';
import { html } from '@grainular/nord';
import './control-hint.css';

type Props = {
  readonly name: Grain<string>;
  readonly description: Grain<string | undefined>;
};

/** What a maker says a control does, beside its name. */
export const ControlHint = ({ name, description }: Props) => html`
  <span class="control-hint" data-part="control-hint">
    <span class="control-hint-name">${name}</span>
    <span class="control-hint-description">${description}</span>
  </span>
`;
