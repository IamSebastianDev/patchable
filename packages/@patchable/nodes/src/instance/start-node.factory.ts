/**
 * Sources need starting and stopping, other nodes do not. Starts what has to be
 * started and returns the matching cleanup, which is safe to run twice.
 */
export const startNode = (node: AudioNode) => {
  if (!(node instanceof AudioScheduledSourceNode)) return () => node.disconnect();

  node.start();

  return () => {
    node.stop();
    node.disconnect();
  };
};
