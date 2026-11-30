/**
 * The scales a pitch can be snapped to: chromatic, major, minor, pentatonic (the
 * minor one), dorian, blues, the major and minor triads, major pentatonic,
 * harmonic minor, Egyptian, whole tone, the two octatonics, starting with a whole
 * step and with a half, and the diminished chord.
 */
export const SCALES = [
  'chr',
  'maj',
  'min',
  'pen',
  'dor',
  'blu',
  'maj3',
  'min3',
  'majp',
  'hrm',
  'egy',
  'whl',
  'oct2',
  'dim',
  'oct1',
] as const;
