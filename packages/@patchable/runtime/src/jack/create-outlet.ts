type Options = {
  readonly node: AudioNode;
  /** The next output in a mixer, fed until an outside cable takes this one. */
  readonly normal?: AudioNode | undefined;
};

/** An output's normal stays broken until its last outside connection is removed. */
export const createOutlet = ({ node, normal }: Options) => {
  if (normal) node.connect(normal);
  const destinations = new Map<AudioNode, number>();

  const connect = (destination: AudioNode) => {
    const count = destinations.get(destination) ?? 0;
    if (count === 0) node.connect(destination);
    if (destinations.size === 0 && normal) node.disconnect(normal);
    destinations.set(destination, count + 1);
    let connected = true;

    return () => {
      if (!connected) return;
      connected = false;
      const remaining = destinations.get(destination)! - 1;
      if (remaining > 0) return void destinations.set(destination, remaining);

      node.disconnect(destination);
      destinations.delete(destination);
      if (destinations.size === 0 && normal) node.connect(normal);
    };
  };

  return { connect };
};
