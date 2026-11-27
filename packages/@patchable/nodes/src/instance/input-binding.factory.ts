/**
 * What stands behind one input of a created node. Each binding knows how to be
 * set or wired, so callers never branch on the kind of port.
 */
export type InputBinding = {
  /** Applies a number or option name. */
  readonly set?: (value: number | string) => void;
  /** Approaches a number smoothly from `time` on, to avoid clicks while audio runs. */
  readonly glide?: (value: number, time: number) => void;
  /** Wires a signal into the input. */
  readonly connect?: (source: AudioNode) => void;
};
