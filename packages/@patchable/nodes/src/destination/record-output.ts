import { processorLoader } from '../instance/processor-loader.factory.js';
import { outputBus } from './output-bus.js';
import { wavFile } from './wav-file.js';

const NAME = 'patchable-recorder';

/** Hands over each block as stereo 16 bit samples, silent ones included. */
const load = processorLoader(`
registerProcessor('${NAME}', class extends AudioWorkletProcessor {
  constructor() {
    super();
    this.done = false;
    this.port.onmessage = () => { this.done = true; };
  }

  process([[left, right]]) {
    const samples = new Int16Array(256);
    // With nothing sounding there are no channels, and the silence is kept.
    if (left !== undefined) {
      for (let i = 0; i < left.length; i += 1) {
        samples[i * 2] = Math.max(-1, Math.min(1, left[i])) * 32767;
        samples[i * 2 + 1] = Math.max(-1, Math.min(1, (right ?? left)[i])) * 32767;
      }
    }
    this.port.postMessage(samples, [samples.buffer]);

    return !this.done;
  }
});
`);

/**
 * Takes down what a context plays, as it reaches the speakers. `stop` gives the
 * take as a WAV file at once, so that the context can be closed right after, and
 * nothing where nothing was taken.
 */
export const recordOutput = (context: BaseAudioContext) => {
  const chunks: Int16Array<ArrayBuffer>[] = [];
  const { level } = outputBus(context);
  const keep = ({ data }: MessageEvent<Int16Array<ArrayBuffer>>) => chunks.push(data);
  let node: AudioWorkletNode | undefined;
  let stopped = false;

  const insert = async () => {
    await load(context);
    if (stopped) return;

    node = new AudioWorkletNode(context, NAME, {
      numberOfOutputs: 0,
      channelCount: 2,
      channelCountMode: 'explicit',
    });
    node.port.addEventListener('message', keep);
    // A port listened to this way holds its messages back until it is started.
    node.port.start();
    level.connect(node);
  };
  const ready = insert();

  const stop = () => {
    stopped = true;
    if (node) {
      level.disconnect(node);
      node.port.removeEventListener('message', keep);
      // A port to the audio thread has no origin to name.
      // oxlint-disable-next-line unicorn/require-post-message-target-origin
      node.port.postMessage('stop');
    }

    return chunks.length > 0 ? wavFile({ chunks, sampleRate: context.sampleRate }) : undefined;
  };

  return { ready, stop };
};
