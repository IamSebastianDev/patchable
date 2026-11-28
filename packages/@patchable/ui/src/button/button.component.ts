import { derived, type Grain } from '@grainular/grains';
import { html } from '@grainular/nord';
import type { ButtonHandling } from './button-handling.js';
import { pushable } from './pushable.directive.js';
import './button.component.css';

type ButtonProps = ButtonHandling & {
  /** Where on the panel it sits, as `left` and `top`. */
  readonly style: Grain<string>;
  readonly shape: Grain<'round' | 'square' | undefined>;
};

/** A round cap in a collar, or a square pad, centred on its place. */
export const Button = (props: ButtonProps) => {
  const { down, style, shape } = props;

  return html`
    <button
      type="button"
      class="push"
      data-part="button"
      data-down="${down}"
      data-shape="${derived(shape, (chosen) => chosen || 'round')}"
      style="${style}"
      ${pushable(props)}
    >
      <span class="push-cap"></span>
    </button>
  `;
};
