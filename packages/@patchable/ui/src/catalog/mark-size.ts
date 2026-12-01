import type { ControlModel } from '@patchable/editor';
import { controlSizes } from '../layout/control-sizes.js';

const square = (side: number) => ({ width: side, height: side });

/** The room a part takes in panel pixels, as it is drawn, or none for what no reference lists. */
export const markSize = (control: ControlModel) => {
  if (control.kind === 'jack') return square(34);
  if (control.kind === 'knob') return square(control.size() || controlSizes.knob);
  if (control.kind === 'button') {
    return square(control.size() || (control.shape() === 'square' ? 24 : 32));
  }
  if (control.kind === 'slider') {
    return { width: 26, height: (control.size() || controlSizes.slider) + 8 };
  }
  if (control.kind !== 'switch') return undefined;
  if (control.appearance() === 'rotary') return square(control.size() || controlSizes.knob);

  return { width: 36, height: 46 };
};
