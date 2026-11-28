import type { Sample } from '@patchable/nodes/factories';

/** What files are brought to, and as long as one may be, in seconds. */
const RATE = 48_000;
const LONGEST = 60;

/**
 * A sound file as a mono sample, named after the file. Rejects what the browser
 * cannot make sound of.
 */
export const readSound = async (file: File): Promise<Sample> => {
  const decoder = new OfflineAudioContext(1, 1, RATE);
  const buffer = await decoder.decodeAudioData(await file.arrayBuffer());
  const channels = Array.from({ length: buffer.numberOfChannels }, (_, at) =>
    buffer.getChannelData(at),
  );
  const length = Math.min(buffer.length, RATE * LONGEST);
  const data = Float32Array.from(
    { length },
    (_, at) => channels.reduce((sum, channel) => sum + channel[at]!, 0) / channels.length,
  );

  return { name: file.name.replace(/\.[^.]+$/, ''), data, rate: RATE };
};
