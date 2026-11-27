import type { Grain } from '@grainular/grains';
import { html } from '@grainular/nord';
import type { ButtonHandling } from './button-handling.js';
import { pushable } from './pushable.directive.js';
import './button.component.css';

type ButtonProps = ButtonHandling & {
  /** Where on the panel it sits, as `left` and `top`. */
  readonly style: Grain<string>;
};

/** A round cap in a collar, centred on its place. */
export const Button = (props: ButtonProps) => {
  const { down, style } = props;

  return html`
    <button
      type="button"
      class="push"
      data-part="button"
      data-down="${down}"
      style="${style}"
      ${pushable(props)}
    >
      <span class="push-cap"></span>
    </button>
  `;
};
