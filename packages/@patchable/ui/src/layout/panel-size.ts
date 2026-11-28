import { DEFAULT_HP, type ModuleHeight } from '@patchable/spec';

/** Eurorack proportions on screen: a width unit (HP), and the height of every panel. */
export const HP = 15;
export const PANEL_HEIGHT = 380;
/** A 1U panel: 39.65 mm to a full one's 128.5. */
export const UTILITY_HEIGHT = 117;

export const panelHeight = (height?: ModuleHeight) =>
  height === '1u' ? UTILITY_HEIGHT : PANEL_HEIGHT;

/** Specs without a width get this one. */
export { DEFAULT_HP };

export const panelWidth = (hp = DEFAULT_HP) => hp * HP;
