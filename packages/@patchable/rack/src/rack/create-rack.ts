import { combined, derived, flattened, grain, readonly } from '@grainular/grains';
import { isSamePlug, screwHeads, type Cable, type Plug, type ScrewHead } from '@patchable/spec';
import { eachFrame } from '../engine/each-frame.js';
import { startEngine } from '../engine/start-engine.js';
import type { PatchModule, RackPatch } from '../patch/rack-patch.js';
import { createRackModule, type RackModule } from './create-rack-module.js';
import { fittingCables } from './fitting-cables.js';

type Options = {
  readonly patch: RackPatch;
  /** Where the sound goes. Injected, so that a rack can also render offline. */
  readonly openAudio: () => { readonly context: BaseAudioContext; readonly close: () => void };
  /** What drives the LEDs: every screen frame, unless a test says otherwise. */
  readonly repeat?: (tick: () => void) => () => void;
};

/** Runs the way to power off, which leaves none. */
const powerOff = (stop: () => void) => {
  stop();
  return undefined;
};

/** The rack as plain data, as it is at this moment. */
const written = (modules: readonly RackModule[], cables: readonly Cable[], screws: ScrewHead) => ({
  modules: modules.map(({ id, spec, source, values }) => ({
    id,
    spec,
    ...(source !== undefined && { source }),
    values: Object.fromEntries(Object.entries(values).map(([name, value]) => [name, value()])),
  })),
  cables,
  screws,
});

/**
 * The state of a rack. Values live here and survive power cycles; the audio is
 * something derived from them that comes and goes.
 */
export const createRack = ({ patch: initial, openAudio, repeat = eachFrame }: Options) => {
  const modules = grain<readonly RackModule[]>(initial.modules.map(createRackModule));
  const cables = grain<readonly Cable[]>(fittingCables(initial));
  const powered = grain(false);
  const screws = grain<ScrewHead>(initial.screws ?? screwHeads[0]);

  // Follows every knob of every module there is, whichever those are.
  const values = flattened(
    derived(modules, (all) => combined(all.flatMap((module) => Object.values(module.values)))),
  );
  /** The rack as plain data, kept current: what to save. */
  const patch = derived(combined([modules, cables, screws, values]), () =>
    written(modules(), cables(), screws()),
  );

  /** Pulls whatever is patched into an input. */
  const unplug = (input: Plug) =>
    cables.update((current) => current.filter(({ to }) => !isSamePlug(to, input)));

  /** Patches a cable, replacing the one its input may already hold. */
  const plug = (cable: Cable) =>
    cables.update((current) => [...current.filter(({ to }) => !isSamePlug(to, cable.to)), cable]);

  /** Puts a module at the end of the rack. */
  const add = (module: Omit<PatchModule, 'id'>) => {
    const added = createRackModule({ ...module, id: crypto.randomUUID() });
    modules.update((all) => [...all, added]);

    return added.id;
  };

  /** Takes a module out, its cables first, so none is left without an end. */
  const remove = (id: string) => {
    cables.update((all) => all.filter(({ from, to }) => from.module !== id && to.module !== id));
    modules.update((all) => all.filter((module) => module.id !== id));
  };

  /**
   * Gives every module from a source its new spec, in place. Knobs stay where
   * they were, and cables stay that still have their jacks.
   */
  const revise = ({ source, spec }: Required<Pick<PatchModule, 'source' | 'spec'>>) => {
    const before = patch();
    const revised = before.modules.map((module) =>
      module.source === source ? { ...module, spec } : module,
    );
    if (revised.every((module, index) => module === before.modules[index])) return;

    replace({ ...before, modules: revised });
  };

  /** Swaps everything for another rack. */
  const replace = (next: RackPatch) => {
    cables.set([]);
    modules.set([]);
    modules.set(next.modules.map(createRackModule));
    cables.set(fittingCables(next));
    screws.set(next.screws ?? screwHeads[0]);
  };

  // Holding the way to power off is what being powered means.
  let shutDown: (() => void) | undefined;

  const powerOn = () => {
    const { context, close } = openAudio();
    const stop = startEngine({ modules, cables, context, repeat });

    return () => {
      stop();
      close();
    };
  };

  const togglePower = () => {
    shutDown = shutDown ? powerOff(shutDown) : powerOn();
    powered.set(shutDown !== undefined);
  };

  return {
    modules: readonly(modules),
    cables: readonly(cables),
    powered: readonly(powered),
    screws: readonly(screws),
    patch,
    setScrews: (head: ScrewHead) => screws.set(head),
    togglePower,
    plug,
    unplug,
    add,
    remove,
    revise,
    replace,
  };
};

export type Rack = ReturnType<typeof createRack>;
