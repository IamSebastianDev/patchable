import type { ModuleInstance } from '../module/instantiate.js';

type Plug = {
  readonly module: ModuleInstance;
  readonly jack: string;
};

type Cable = {
  /** An output jack. */
  readonly from: Plug;
  /** An input jack. */
  readonly to: Plug;
};

/** Patches a cable between two modules and returns the way to pull it out again. */
export const patch = ({ from, to }: Cable) => {
  const { node, occupy } = to.module.inlet(to.jack);

  // Claim the input first, so a taken jack is refused before anything is connected.
  const release = occupy();

  const connect = () => {
    try {
      return from.module.connect(from.jack, node);
    } catch (error) {
      // No cable was made, so the input must not stay claimed.
      release();
      throw error;
    }
  };
  const disconnect = connect();

  return () => {
    disconnect();
    release();
  };
};
