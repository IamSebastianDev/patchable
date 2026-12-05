import type { MidiMapping } from '@patchable/spec';

export type CcMessage = MidiMapping & {
  /** Where the control stands, from 0 to 1. */
  readonly position: number;
};

/** The control change in a message, if it is one. */
export const readCc = (device: string, bytes: ArrayLike<number>): CcMessage | undefined => {
  const [status = 0, cc = 0, value = 0] = Array.from(bytes);
  // 120 and above are messages about the channel rather than controls.
  if ((status & 0xf0) !== 0xb0 || cc >= 120) return undefined;

  return { device, channel: (status & 0x0f) + 1, cc, position: value / 127 };
};
