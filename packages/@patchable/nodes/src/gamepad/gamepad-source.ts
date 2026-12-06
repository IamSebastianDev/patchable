/** One controller as it stands: its sticks and buttons in the browser's standard layout. */
export type Pad = {
  /** What it is picked by, which tells two of a kind apart. */
  readonly name: string;
  /** Left stick across and down, then the right one, each -1 to 1. */
  readonly axes: readonly number[];
  /** How far each button is pressed, 0 to 1. */
  readonly buttons: readonly number[];
};

/**
 * Where controllers come from. Implemented by whoever has the devices, as a page
 * has and an audio thread has not.
 */
export type GamepadSource = {
  /** The names of the controllers there are right now. */
  readonly devices: () => readonly string[];
  /** Hears how all of them stand, again and again, until the returned function is called. */
  readonly listen: (hear: (pads: readonly Pad[]) => void) => () => void;
  /** Told when controllers come or go, until the returned function is called. */
  readonly watch: (changed: () => void) => () => void;
  /**
   * Shakes the named controller, 0 to 1 each: the strong motor is the heavy, low
   * one and the weak motor the light, high one. It lasts only a moment, so it is
   * said again for as long as it is wanted, and 0 and 0 stills it.
   */
  readonly rumble: (device: string, strong: number, weak: number) => void;
};
