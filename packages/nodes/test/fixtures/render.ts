export const render = async (context: OfflineAudioContext) => {
  const buffer = await context.startRendering();

  return buffer.getChannelData(0);
};
