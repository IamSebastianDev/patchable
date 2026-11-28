export const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

/** The note some semitones above C1, snapped to the nearest. */
export const noteName = (semitones: number) => {
  const note = Math.round(semitones);
  const within = ((note % 12) + 12) % 12;

  return `${NOTE_NAMES[within]}${1 + Math.floor(note / 12)}`;
};
