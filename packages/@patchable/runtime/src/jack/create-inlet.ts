type Options = {
  readonly node: AudioNode;
  /** What the jack hears while nothing is patched into it. */
  readonly normal?: AudioNode | undefined;
};

/**
 * The receiving side of an input jack. Web Audio cannot tell whether an input is
 * connected, so the inlet keeps track: a cable occupies it, which breaks the
 * normal until the cable is released. One jack takes one cable.
 */
export const createInlet = ({ node, normal }: Options) => {
  normal?.connect(node);

  let occupied = false;

  const occupy = () => {
    if (occupied) throw new Error('The jack is already patched.');

    occupied = true;
    normal?.disconnect(node);

    // Each cable gets its own release, so a stale one cannot undo a later cable.
    let released = false;

    return () => {
      if (released) return;

      released = true;
      occupied = false;
      normal?.connect(node);
    };
  };

  return { node, occupy };
};

export type Inlet = ReturnType<typeof createInlet>;
