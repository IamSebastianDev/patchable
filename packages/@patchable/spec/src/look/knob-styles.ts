/** The first is what a knob, or a rotary switch, is where it does not say. */
export const knobStyles = ['standard', 'skirted', 'pointer', 'cap'] as const;

export type KnobStyle = (typeof knobStyles)[number];
