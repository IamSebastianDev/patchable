import { combined, derived, flattened, grain, readonly } from '@grainular/grains';
import {
  DEFAULT_CABLE_LOOK,
  isSamePlug,
  screwHeads,
  type Cable,
  type CableLook,
  type CaseSize,
  type Place,
  type Plug,
  type ScrewHead,
} from '@patchable/spec';
import { eachFrame } from '../engine/each-frame.js';
import { startEngine } from '../engine/start-engine.js';
import type { PatchModule, RackPatch } from '../patch/rack-patch.js';
import { createRackModule, type RackModule } from './create-rack-module.js';
import { fittingCables } from './fitting-cables.js';
import { placeModules } from './place-modules.js';
import { fits, freePlace, smallestCase } from './placement.js';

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

type State = {
  readonly modules: readonly RackModule[];
  readonly cables: readonly Cable[];
  readonly screws: ScrewHead;
  readonly size: CaseSize;
  readonly look: CableLook;
};

/** The rack as plain data, as it is at this moment. */
const written = ({ modules, ...rest }: State) => ({
  ...rest,
  modules: modules.map(({ id, spec, source, values, at }) => ({
    id,
    spec,
    ...(source !== undefined && { source }),
    at: at(),
    values: Object.fromEntries(Object.entries(values).map(([name, value]) => [name, value()])),
  })),
});

/** Everything a patch says, with places given to whatever has none. */
const opened = (patch: RackPatch) => {
  const { modules, size } = placeModules(patch);

  return {
    modules: modules.map(createRackModule),
    cables: fittingCables(patch),
    screws: patch.screws ?? screwHeads[0],
    size,
    look: patch.look ?? DEFAULT_CABLE_LOOK,
  };
};

/**
 * The state of a rack. Values live here and survive power cycles; the audio is
 * something derived from them that comes and goes.
 */
export const createRack = ({ patch: initial, openAudio, repeat = eachFrame }: Options) => {
  const start = opened(initial);
  const modules = grain<readonly RackModule[]>(start.modules);
  const cables = grain<readonly Cable[]>(start.cables);
  const screws = grain<ScrewHead>(start.screws);
  const size = grain<CaseSize>(start.size);
  const look = grain<CableLook>(start.look);
  const powered = grain(false);

  // Follows every knob and place of every module there is, whichever those are.
  const states = flattened(
    derived(modules, (all) =>
      combined(all.flatMap(({ values, at }) => [at, ...Object.values(values)])),
    ),
  );
  /** The rack as plain data, kept current: what to save. */
  const patch = derived(combined([modules, cables, screws, size, look, states]), () =>
    written({
      modules: modules(),
      cables: cables(),
      screws: screws(),
      size: size(),
      look: look(),
    }),
  );

  /** What takes up room, as it is now. */
  const occupants = () => modules().map(({ id, spec, at }) => ({ id, spec, at: at() }));

  /** Pulls whatever is patched into an input. */
  const unplug = (input: Plug) =>
    cables.update((current) => current.filter(({ to }) => !isSamePlug(to, input)));

  /** Patches a cable, replacing the one its input may already hold. */
  const plug = (cable: Cable) =>
    cables.update((current) => [...current.filter(({ to }) => !isSamePlug(to, cable.to)), cable]);

  /** Puts a module in the first room there is, adding a row to a full case. */
  const add = (module: Omit<PatchModule, 'id' | 'at'>) => {
    const at = freePlace({ spec: module.spec, others: occupants(), size: size() });
    const added = createRackModule({ ...module, id: crypto.randomUUID(), at });
    size.update(({ hp, rows }) => ({ hp, rows: Math.max(rows, at.row + 1) }));
    modules.update((all) => [...all, added]);

    return added.id;
  };

  /** Moves a module, if there is room for it there. */
  const move = (id: string, at: Place) => {
    const others = occupants();
    const occupant = others.find((other) => other.id === id);
    const module = modules().find((other) => other.id === id);

    if (occupant && module && fits({ occupant: { ...occupant, at }, others, size: size() })) {
      module.at.set(at);
    }
  };

  /** Resizes the case, never below what holds the modules where they are. */
  const resize = ({ hp, rows }: CaseSize) => {
    const least = smallestCase(occupants());
    size.set({ hp: Math.max(least.hp, hp), rows: Math.max(least.rows, rows) });
  };

  /** Gives one cable a look of its own. */
  const restyle = (cable: Cable, changes: Partial<CableLook>) =>
    cables.update((all) =>
      all.map((other) =>
        other === cable ? { ...cable, look: { ...cable.look, ...changes } } : other,
      ),
    );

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
    const state = opened(next);
    cables.set([]);
    modules.set([]);
    size.set(state.size);
    modules.set(state.modules);
    cables.set(state.cables);
    screws.set(state.screws);
    look.set(state.look);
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
    size: readonly(size),
    look: readonly(look),
    patch,
    setScrews: (head: ScrewHead) => screws.set(head),
    setLook: (changes: Partial<CableLook>) => look.update((now) => ({ ...now, ...changes })),
    move,
    resize,
    restyle,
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
