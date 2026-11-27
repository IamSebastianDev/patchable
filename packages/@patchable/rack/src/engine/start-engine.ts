import { instantiate, patch } from '@patchable/runtime';
import type { WritableGrain } from '@grainular/grains';
import type { RackPatch } from '../patch/rack-patch.js';

type Options = {
  readonly modules: readonly {
    readonly id: string;
    readonly spec: unknown;
    readonly values: Readonly<Record<string, WritableGrain<number>>>;
  }[];
  readonly cables: RackPatch['cables'];
  readonly context: BaseAudioContext;
};

/**
 * Builds the audio for a rack and keeps it following the rack's values. Returns
 * the way to take it all down again.
 */
export const startEngine = ({ modules, cables, context }: Options) => {
  const instances = new Map(modules.map(({ id, spec }) => [id, instantiate(spec, context)]));

  cables.forEach(({ from, to }) =>
    patch({
      from: { module: instances.get(from.module)!, jack: from.jack },
      to: { module: instances.get(to.module)!, jack: to.jack },
    }),
  );

  // The engine only listens: turning a knob is nothing but setting its grain.
  const subscriptions = modules.flatMap(({ id, values }) => {
    const { set } = instances.get(id)!;

    return Object.entries(values).map(([control, value]) => {
      set(control, value());

      return value.subscribe((next) => set(control, next));
    });
  });

  return () => {
    subscriptions.forEach((unsubscribe) => unsubscribe());
    instances.forEach((instance) => instance.dispose());
  };
};
