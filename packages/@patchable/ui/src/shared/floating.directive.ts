import { createFloating } from './create-floating.js';
import { hoverHints } from './hover-hints.js';

/** The hints of the rack, which the user can switch off. */
export const floating = createFloating(hoverHints.tooltips);
