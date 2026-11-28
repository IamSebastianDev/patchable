/**
 * What each side of a rendering sounds like: how loud, and how high. Over one
 * second, the number of rising zero crossings is the frequency in Hertz.
 *
 * `from` leaves out that share of the start from the peak: the speakers' DC
 * blocker takes a moment to find its level.
 */
export const listen = async (context: OfflineAudioContext, from = 0) => {
  const buffer = await context.startRendering();

  return [0, 1].map((channel) => {
    const samples = buffer.getChannelData(channel);
    const peak = samples
      .subarray(samples.length * from)
      .reduce((max, sample) => Math.max(max, Math.abs(sample)), 0);
    const crossings = samples.filter(
      (sample, index) => index > 0 && samples[index - 1]! < 0 && sample >= 0,
    ).length;

    return { peak: Math.round(peak * 100) / 100, hertz: Math.round(crossings / 10) * 10 };
  });
};
