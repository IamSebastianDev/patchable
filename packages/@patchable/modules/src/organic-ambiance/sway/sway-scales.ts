/**
 * What the eight buttons play in each scale, in semitones above middle C, as they
 * climb the D-pad and then the face buttons.
 */
export const swayScales = [
  { id: 'min', name: 'Minor', notes: [0, 2, 3, 5, 7, 8, 10, 12] },
  { id: 'maj', name: 'Major', notes: [0, 2, 4, 5, 7, 9, 11, 12] },
  { id: 'dor', name: 'Dorian', notes: [0, 2, 3, 5, 7, 9, 10, 12] },
  { id: 'pen', name: 'Minor pentatonic', notes: [0, 3, 5, 7, 10, 12, 15, 17] },
  { id: 'blu', name: 'Blues', notes: [0, 3, 5, 6, 7, 10, 12, 15] },
  { id: 'hij', name: 'Hijaz', notes: [0, 1, 4, 5, 7, 8, 10, 12] },
];
