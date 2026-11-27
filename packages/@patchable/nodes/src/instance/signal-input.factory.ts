/** A `sig` input: other nodes feed it. `index` picks among a node's numbered inputs. */
export const signalInput = (node: AudioNode, index = 0) => ({
  connect: (source: AudioNode) => {
    source.connect(node, 0, index);
  },
});
