import type { Sample } from '@patchable/nodes/factories';

/** A sound as a file can carry it: its samples as 16 bit numbers, in base64. */
export type SoundText = {
  readonly name: string;
  readonly rate: number;
  readonly data: string;
};

/** As far as a 16 bit number goes. */
const FULL = 32_767;
/** As many bytes as are put into text at a time, which is not too many to pass along. */
const CHUNK = 0x8000;

export const soundToText = ({ name, rate, data }: Sample): SoundText => {
  const numbers = Int16Array.from(data, (value) =>
    Math.round(Math.max(-1, Math.min(1, value)) * FULL),
  );
  const bytes = new Uint8Array(numbers.buffer);
  const chunks = Array.from({ length: Math.ceil(bytes.length / CHUNK) }, (_, at) =>
    String.fromCharCode(...bytes.subarray(at * CHUNK, (at + 1) * CHUNK)),
  );

  return { name, rate, data: btoa(chunks.join('')) };
};

/** Throws where the text is no base64. */
export const soundFromText = ({ name, rate, data }: SoundText): Sample => {
  const bytes = Uint8Array.from(atob(data), (letter) => letter.charCodeAt(0));
  // A byte left over is half a number, and none.
  const numbers = new Int16Array(bytes.buffer, 0, Math.floor(bytes.length / 2));

  return { name, rate, data: Float32Array.from(numbers, (value) => value / FULL) };
};
