import type { Fault, View } from '@patchable/spec';
import type { Grain, WritableGrain } from '@grainular/grains';
import { instantiate, type ModuleInstance } from '@patchable/runtime';
import type { Cable } from '@patchable/spec';
import { createBrownout } from './create-brownout.js';
import { followCables } from './follow-cables.js';
import { followProbe, type Probe } from './follow-probe.js';
import { followLeds } from './follow-leds.js';

type EngineModule = {
  readonly id: string;
  readonly spec: unknown;
  readonly values: Readonly<Record<string, WritableGrain<number>>>;
  readonly levels: Readonly<Record<string, WritableGrain<number>>>;
  readonly views?: Readonly<Record<string, WritableGrain<View | undefined>>>;
  /** What was picked on its screens, by `display.item`. */
  readonly choices?: WritableGrain<Readonly<Record<string, string>>>;
  /** Code by node id, for a module whose code may change while it runs. */
  readonly code?: Grain<Readonly<Record<string, string | undefined>>>;
  /** Where to say what is wrong with that code. */
  readonly faults?: WritableGrain<Readonly<Record<string, Fault>>>;
};

type Options = {
  readonly modules: Grain<readonly EngineModule[]>;
  readonly cables: Grain<readonly Cable[]>;
  /** How badly what feeds each module browns out, from 0 to 1, by module id. */
  readonly strain: Grain<Readonly<Record<string, number>>>;
  readonly context: BaseAudioContext;
  readonly repeat: (tick: () => void) => () => void;
  /** The jack being listened in on, and where to say what is heard. */
  readonly probe?: Probe;
  /** Whether to spare the lights that only follow a signal. */
  readonly performanceMode?: Grain<boolean>;
};

/** A running module, and the way to take it down again. */
const build = (module: EngineModule, { context, performanceMode }: Options) => {
  const { spec, values, levels, views = {}, code, faults, choices } = module;
  const instance = instantiate(spec, context);
  // Each its own, as modules may be fed by different supplies.
  const brownout = createBrownout(context);
  const steady = instance.drift(brownout.output);

  instance.darken(performanceMode?.() ?? false);
  const relight = performanceMode?.subscribe(instance.darken);

  const subscriptions = Object.entries(values).map(([control, value]) => {
    instance.set(control, value());

    return value.subscribe((next) => instance.set(control, next));
  });

  const pick = (all: Readonly<Record<string, string>>) =>
    Object.entries(all).forEach(([key, value]) => {
      const [display = '', item = ''] = key.split('.');
      instance.choose(display, item, value);
    });
  pick(choices?.() ?? {});
  const unpick = choices?.subscribe(pick);

  const unwrite = code?.subscribe((all) =>
    Object.entries(all).forEach(([node, text]) => instance.rewrite(node, text)),
  );

  const dispose = () => {
    relight?.();
    unwrite?.();
    unpick?.();
    faults?.set({});
    subscriptions.forEach((unsubscribe) => unsubscribe());
    steady();
    brownout.dispose();
    instance.dispose();
    // Without power nothing is lit.
    Object.values(levels).forEach((level) => level.set(0));
    Object.values(views).forEach((view) => view.set(undefined));
  };

  return { instance, strain: brownout.strain, dispose };
};

/**
 * Builds the audio for a rack and keeps it following the rack's modules, values,
 * cables and the strain on its supplies. The engine only listens: changing the
 * rack is nothing but setting its grains. Returns the way to take it all down again.
 */
export const startEngine = (options: Options) => {
  const { modules, cables, strain, context, repeat, probe } = options;
  const running = new Map<string, ReturnType<typeof build>>();
  const instances = new Map<string, ModuleInstance>();

  // Only what differs is built or taken down: the rest keeps sounding.
  const syncModules = (list: readonly EngineModule[]) => {
    const wanted = new Set(list.map(({ id }) => id));

    [...running]
      .filter(([id]) => !wanted.has(id))
      .forEach(([id, { dispose }]) => {
        dispose();
        running.delete(id);
        instances.delete(id);
      });

    list
      .filter(({ id }) => !running.has(id))
      .forEach((module) => {
        const built = build(module, options);
        built.strain(strain()[module.id] ?? 0);
        running.set(module.id, built);
        instances.set(module.id, built.instance);
      });
  };
  const syncCables = followCables(instances);

  // A cable to a module without power is left alone until both ends have it.
  const sync = () => {
    syncModules(modules());
    syncCables(
      cables().filter(({ from, to }) => instances.has(from.module) && instances.has(to.module)),
    );
  };
  sync();

  const subscriptions = [
    modules.subscribe(sync),
    cables.subscribe(sync),
    strain.subscribe((all) => running.forEach((built, id) => built.strain(all[id] ?? 0))),
  ];
  const unfollow = followLeds({ modules, instances, repeat });

  const unprobe = probe && followProbe({ ...probe, instances, context, repeat });

  return () => {
    unprobe?.();
    unfollow();
    subscriptions.forEach((unsubscribe) => unsubscribe());
    running.forEach(({ dispose }) => dispose());
  };
};
