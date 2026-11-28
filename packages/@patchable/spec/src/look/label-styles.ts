/**
 * What lettering is stuck on rather than printed: torn tape written on with a
 * marker or a ballpoint, or the raised letters of a label maker.
 */
export const labelStyles = ['marker', 'biro', 'emboss'] as const;

export type LabelStyle = (typeof labelStyles)[number];
