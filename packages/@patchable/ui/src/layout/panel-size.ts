/** Eurorack proportions on screen: a width unit (HP), and the height of every panel. */
export const HP = 15;
export const PANEL_HEIGHT = 380;

/** Specs without a width get this one. */
export const DEFAULT_HP = 6;

export const panelWidth = (hp = DEFAULT_HP) => hp * HP;
