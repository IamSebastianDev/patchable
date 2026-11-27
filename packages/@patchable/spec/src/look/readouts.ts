/**
 * When a knob or slider prints its value: while it is pointed at or in use, which
 * is what it does unless it says, or always, or never.
 */
export const readouts = ['hover', 'always', 'never'] as const;

export type Readout = (typeof readouts)[number];
