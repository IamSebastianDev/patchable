import type { LabelStyle } from '@patchable/spec';
import { controlSizes } from '../layout/control-sizes.js';

/** The styles written by hand, on tape or straight on the panel. */
const WRITTEN: ReadonlySet<LabelStyle | undefined> = new Set<LabelStyle>([
  'marker',
  'biro',
  'felt',
  'hand',
]);

/** How tall lettering is that does not say: handwriting needs more room than print. */
export const labelSize = (look: LabelStyle | undefined) =>
  WRITTEN.has(look) ? controlSizes.handwriting : controlSizes.label;
