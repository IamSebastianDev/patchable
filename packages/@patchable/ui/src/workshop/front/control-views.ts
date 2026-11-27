import { combined, derived, grain } from '@grainular/grains';
import { createDirective, html, type ComponentFragment } from '@grainular/nord';
import type { ControlModel, Editor } from '@patchable/editor';
import { Jack } from '../../jack/jack.component.js';
import { Knob } from '../../knob/knob.component.js';
import type { ModelLayout } from '../../layout/layout-model.js';
import { positionStyle } from '../../layout/position-style.js';

type Kind = ControlModel['kind'];
type ModelBy = { [K in Kind]: Extract<ControlModel, { kind: K }> };

export type ViewProps<K extends Kind = Kind> = {
  readonly editor: Editor;
  readonly layout: ModelLayout;
  readonly control: ModelBy[K];
};

/** A control shows its label, or its id when it has none. */
const labelOf = ({ id, label }: ControlModel) =>
  derived(combined([id, label]), ([name, text]) => text ?? name);

const knob = ({ editor, layout, control }: ViewProps<'knob' | 'slider'>) => {
  const { min, max, curve } = control;

  return Knob({
    label: labelOf(control),
    value: editor.knobValue(control),
    range: derived(combined([min, max, curve]), ([low, high, bend]) => ({
      min: low,
      max: high,
      // An unset curve is held as `''` once it has been through a select.
      curve: bend || undefined,
    })),
    initial: control.default,
    style: positionStyle(layout.controlAt(control)),
  });
};

/** A module on its own has nothing to be patched to, so its jacks do nothing. */
const inert = createDirective(() => undefined);

const jack = ({ layout, control }: ViewProps<'jack'>) =>
  Jack({
    label: labelOf(control),
    dir: control.dir(),
    module: 'draft',
    jack: control.id,
    style: positionStyle(layout.controlAt(control)),
    state: grain('idle'),
    behaviour: inert,
  });

const blank = () => html``;

/** How each kind of control is drawn from its model. */
export const controlViews: { readonly [K in Kind]: (props: ViewProps<K>) => ComponentFragment } = {
  knob,
  slider: knob,
  jack,
  switch: blank,
  button: blank,
  led: blank,
  scope: blank,
};
