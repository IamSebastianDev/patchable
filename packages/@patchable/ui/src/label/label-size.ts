import type { LabelStyle } from '@patchable/spec';
import { controlSizes } from '../layout/control-sizes.js';

/** How tall lettering is that does not say: handwriting needs more room than print. */
export const labelSize = (look: LabelStyle | undefined) =>
  look === 'marker' || look === 'biro' ? controlSizes.handwriting : controlSizes.label;
