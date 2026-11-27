/**
 * A context playing to the speakers. Browsers only allow this from a user
 * gesture, so it is opened at power on rather than up front.
 */
export const openLiveAudio = () => {
  const context = new AudioContext();

  return { context, close: () => void context.close() };
};
