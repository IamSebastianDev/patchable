/**
 * Where MIDI comes from. Implemented by whoever has the devices, as a page has
 * and an audio thread has not; a test can be one.
 */
export type MidiSource = {
  /** The names of the devices there are right now. */
  readonly devices: () => readonly string[];
  /** Hears every message of every device, until the returned function is called. */
  readonly listen: (hear: (device: string, bytes: ArrayLike<number>) => void) => () => void;
  /** Whether the devices were asked for and not given. */
  readonly refused: () => boolean;
  /** Told when devices come or go, or are refused, until the returned function is called. */
  readonly watch: (changed: () => void) => () => void;
};
