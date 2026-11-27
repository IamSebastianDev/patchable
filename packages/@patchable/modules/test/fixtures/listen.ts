/**
 * What each side of a rendering sounds like: how loud, and how high. Over one
 * second, the number of rising zero crossings is the frequency in Hertz.
 */
export const listen = async (context: OfflineAudioContext) => {
  const buffer = await context.startRendering();

  return [0, 1].map((channel) => {
    const samples = buffer.getChannelData(channel);
    const peak = samples.reduce((max, sample) => Math.max(max, Math.abs(sample)), 0);
    const crossings = samples.filter(
      (sample, index) => index > 0 && samples[index - 1]! < 0 && sample >= 0,
    ).length;

    return { peak: Math.round(peak * 100) / 100, hertz: Math.round(crossings / 10) * 10 };
  });
};
