/** The semitones of an octave that are in each scale, in the order of `SCALES`. */
export const SCALE_INTERVALS = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
  [0, 2, 4, 5, 7, 9, 11],
  [0, 2, 3, 5, 7, 8, 10],
  [0, 3, 5, 7, 10],
  [0, 2, 3, 5, 7, 9, 10],
  [0, 3, 5, 6, 7, 10],
  [0, 4, 7],
  [0, 3, 7],
] as const;
