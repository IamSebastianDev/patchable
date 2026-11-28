type Options = {
  /** Stereo 16 bit samples, left and right taking turns, in as many pieces. */
  readonly chunks: readonly Int16Array<ArrayBuffer>[];
  readonly sampleRate: number;
};

const CHANNELS = 2;
const BYTES = 2;

/** Sound as a WAV file: a header saying what it is, and then the samples. */
export const wavFile = ({ chunks, sampleRate }: Options) => {
  const size = chunks.reduce((sum, chunk) => sum + chunk.byteLength, 0);
  const header = new DataView(new ArrayBuffer(44));
  const text = (at: number, word: string) =>
    new TextEncoder().encode(word).forEach((byte, index) => header.setUint8(at + index, byte));

  text(0, 'RIFF');
  header.setUint32(4, 36 + size, true);
  text(8, 'WAVE');
  text(12, 'fmt ');
  header.setUint32(16, 16, true);
  // Plain samples, uncompressed.
  header.setUint16(20, 1, true);
  header.setUint16(22, CHANNELS, true);
  header.setUint32(24, sampleRate, true);
  header.setUint32(28, sampleRate * CHANNELS * BYTES, true);
  header.setUint16(32, CHANNELS * BYTES, true);
  header.setUint16(34, BYTES * 8, true);
  text(36, 'data');
  header.setUint32(40, size, true);

  return new Blob([header.buffer, ...chunks], { type: 'audio/wav' });
};
