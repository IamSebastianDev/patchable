import type { ModuleSpec } from '@patchable/spec';

type Options = {
  readonly spec: ModuleSpec;
  readonly context: BaseAudioContext;
};

/** A signal per button, 1 while it is down and 0 while it is up. */
export const createButtons = ({ spec: { controls }, context }: Options) =>
  new Map(
    controls.flatMap((control) => {
      if (control.kind !== 'button') return [];

      const node = new ConstantSourceNode(context, { offset: control.default ? 1 : 0 });
      node.start();

      return [[control.id, node] as const];
    }),
  );
