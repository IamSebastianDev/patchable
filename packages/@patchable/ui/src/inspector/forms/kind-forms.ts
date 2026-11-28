import type { ComponentFragment } from '@grainular/nord';
import type { ControlModel } from '@patchable/editor';
import type { ControlFormProps } from './control-form-props.js';
import { ButtonForm } from './button-form.component.js';
import { DisplayForm } from './display-form.component.js';
import { DecalForm } from './decal-form.component.js';
import { ImageForm } from './image-form.component.js';
import { LabelForm } from './label-form.component.js';
import { LineForm } from './line-form.component.js';
import { JackForm } from './jack-form.component.js';
import { LedForm } from './led-form.component.js';
import { MeterForm } from './meter-form.component.js';
import { RangeForm } from './range-form.component.js';
import { SocketForm } from './socket-form.component.js';
import { SwitchForm } from './switch-form.component.js';

type Kind = ControlModel['kind'];

/**
 * What each kind of control has beyond the basics. A new kind needs a form here,
 * and the type asks for it.
 */
export const kindForms: {
  readonly [K in Kind]: (props: ControlFormProps<K>) => ComponentFragment;
} = {
  knob: RangeForm,
  slider: RangeForm,
  jack: JackForm,
  switch: SwitchForm,
  button: ButtonForm,
  led: LedForm,
  meter: MeterForm,
  display: DisplayForm,
  decal: DecalForm,
  image: ImageForm,
  label: LabelForm,
  line: LineForm,
  socket: SocketForm,
};
