import { createRack } from '../../src/rack/create-rack.js';
import { starter } from './starter.js';

const SAMPLE_RATE = 48_000;

/** A rack that renders a second offline, and remembers whether it was closed. */
export const offlineRack = () => {
  const context = new OfflineAudioContext(2, SAMPLE_RATE, SAMPLE_RATE);
  const closed: boolean[] = [];

  const rack = createRack({
    patch: starter,
    settle: 0,
    openAudio: () => ({ context, close: () => void closed.push(true) }),
  });

  const listen = async () => {
    const samples = (await context.startRendering()).getChannelData(0);
    // Not the first tenth, while the output's DC blocker finds its level.
    const peak = samples
      .subarray(samples.length / 10)
      .reduce((max, sample) => Math.max(max, Math.abs(sample)), 0);
    const crossings = samples.filter(
      (sample, index) => index > 0 && samples[index - 1]! < 0 && sample >= 0,
    ).length;

    return { peak: Math.round(peak * 100) / 100, hertz: Math.round(crossings / 10) * 10 };
  };

  return { rack, closed, listen };
};
