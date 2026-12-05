/**
 * What the twelve buttons play in each scale, in semitones above middle C. The
 * first eight climb the D-pad and the face buttons; the last four, on L2, L1, R1
 * and R2, are notes from outside the scale.
 */
export const swayScales = [
  // The one scale whose eighth button is the leading note rather than a C.
  { id: 'min', name: 'Minor', notes: [0, 2, 3, 5, 7, 8, 10, 11, 1, 4, 6, 9] },
  { id: 'maj', name: 'Major', notes: [0, 2, 4, 5, 7, 9, 11, 12, 1, 3, 6, 10] },
  { id: 'dor', name: 'Dorian', notes: [0, 2, 3, 5, 7, 9, 10, 12, 1, 4, 6, 11] },
  { id: 'pen', name: 'Minor pentatonic', notes: [0, 3, 5, 7, 10, 12, 15, 17, 1, 2, 6, 11] },
  { id: 'blu', name: 'Blues', notes: [0, 3, 5, 6, 7, 10, 12, 15, 1, 2, 4, 11] },
  { id: 'hij', name: 'Hijaz', notes: [0, 1, 4, 5, 7, 8, 10, 12, 2, 3, 6, 11] },
];
