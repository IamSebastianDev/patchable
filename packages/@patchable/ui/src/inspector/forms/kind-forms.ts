import { html, type ComponentFragment } from '@grainular/nord';
import type { Control } from '@patchable/spec';
import type { ControlFormProps } from './control-form-props.js';
import { JackForm } from './jack-form.component.js';
import { RangeForm } from './range-form.component.js';

const nothingMore = () => html``;

/**
 * What each kind of control has beyond the basics. A new kind needs a form here,
 * and the type asks for it.
 */
export const kindForms: Readonly<
  Record<Control['kind'], (props: ControlFormProps) => ComponentFragment>
> = {
  knob: RangeForm,
  slider: RangeForm,
  jack: JackForm,
  switch: nothingMore,
  button: nothingMore,
  led: nothingMore,
  scope: nothingMore,
};
