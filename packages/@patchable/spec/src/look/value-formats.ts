/**
 * How a knob or slider prints its value, where not as a plain number: as the note
 * so many semitones above C1, a whole number, a share of 1 in percent, a
 * frequency in Hz, or a time in seconds. A `whole` one also turns in whole steps.
 */
export const valueFormats = ['note', 'whole', 'percent', 'hz', 'time'] as const;

export type ValueFormat = (typeof valueFormats)[number];
