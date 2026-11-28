/** A piano along two rows of letters, from middle C, by where the keys are. */
const SEMITONES: Readonly<Record<string, number>> = {
  KeyA: 0,
  KeyW: 1,
  KeyS: 2,
  KeyE: 3,
  KeyD: 4,
  KeyF: 5,
  KeyT: 6,
  KeyG: 7,
  KeyY: 8,
  KeyH: 9,
  KeyU: 10,
  KeyJ: 11,
  KeyK: 12,
  KeyO: 13,
  KeyL: 14,
  KeyP: 15,
  Semicolon: 16,
};
/** Down an octave, and up one. */
const SHIFTS: Readonly<Record<string, number>> = { KeyZ: -12, KeyX: 12 };

/** Where letters are typed, or pick from a list or menu. */
const claims = 'input, textarea, select, dialog, [popover]';

/**
 * The computer's own keys as a MIDI keyboard: tells of notes as MIDI bytes until
 * the returned function is called.
 */
export const computerKeys = (send: (bytes: readonly number[]) => void) => {
  // The note each key down is playing, which an octave change leaves alone.
  const playing = new Map<string, number>();
  let shift = 0;

  const press = ({ code, metaKey, ctrlKey, altKey, repeat, target }: KeyboardEvent) => {
    if (metaKey || ctrlKey || altKey || repeat) return;
    if (target instanceof Element && target.closest(claims)) return;

    shift = Math.min(36, Math.max(-48, shift + (SHIFTS[code] ?? 0)));
    const semitone = SEMITONES[code];
    if (semitone === undefined) return;

    const note = 60 + shift + semitone;
    playing.set(code, note);
    send([0x90, note, 100]);
  };

  const lift = (code: string) => {
    const note = playing.get(code);
    if (note === undefined) return;

    playing.delete(code);
    send([0x80, note, 0]);
  };

  const lifetime = new AbortController();
  const { signal } = lifetime;
  window.addEventListener('keydown', press, { signal });
  window.addEventListener('keyup', ({ code }) => lift(code), { signal });
  // Keys let go of while the window is away are never heard of.
  window.addEventListener('blur', () => [...playing.keys()].forEach(lift), { signal });

  return () => {
    [...playing.keys()].forEach(lift);
    lifetime.abort();
  };
};
