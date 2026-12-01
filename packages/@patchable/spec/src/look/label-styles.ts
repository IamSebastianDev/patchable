/**
 * What lettering is, where it is not just printed: torn tape written on with a
 * marker or a ballpoint, the raised letters of a label maker, or printed in a
 * fine thin face, with a broad felt tip or in handwriting, as written.
 */
export const labelStyles = ['marker', 'biro', 'emboss', 'deco', 'mono', 'felt', 'hand'] as const;

export type LabelStyle = (typeof labelStyles)[number];
