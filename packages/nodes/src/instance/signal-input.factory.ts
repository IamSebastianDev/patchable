/** A `sig` input: other nodes feed it. */
export const signalInput = (node: AudioNode) => ({
  connect: (source: AudioNode) => {
    source.connect(node);
  },
});
