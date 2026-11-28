import { combined, derived, flattened, grain, readonly } from '@grainular/grains';
import {
  isSamePlug,
  needsPower,
  supplyIn,
  TRIP_AT,
  type Cable,
  type CaseSize,
  type Color,
  type Place,
  type Plug,
  type ScrewHead,
} from '@patchable/spec';
import { eachFrame } from '../engine/each-frame.js';
import { createRackHistory } from '../history/create-rack-history.js';
import { startEngine } from '../engine/start-engine.js';
import type { PatchModule, RackPatch } from '../patch/rack-patch.js';
import { createRackModule, type RackModule } from './create-rack-module.js';
import { createValues } from './create-values.js';
import { moduleDraw } from '../power/module-draw.js';
import { plugHeader } from '../power/plug-header.js';
import { plugIn } from '../power/plug-in.js';
import { strainOf } from '../power/strain-of.js';
import { opened } from './opened.js';
import { fits, freePlace, smallestCase } from './placement.js';

type Options = {
  readonly patch: RackPatch;
  /** Where the sound goes. Injected, so that a rack can also render offline. */
  readonly openAudio: () => { readonly context: BaseAudioContext; readonly close: () => void };
  /** What drives the LEDs: every screen frame, unless a test says otherwise. */
  readonly repeat?: (tick: () => void) => () => void;
  /** How long the rack is still before that makes a step to undo. */
  readonly settle?: number;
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
  readonly cableColor: Color;
  readonly wired: readonly string[];
  readonly autowire: boolean;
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

/**
 * The state of a rack. Values live here and survive power cycles; the audio is
 * something derived from them that comes and goes.
 */
export const createRack = (options: Options) => {
  const { patch: initial, openAudio, repeat = eachFrame, settle = 300 } = options;
  const start = opened(initial);
  const modules = grain<readonly RackModule[]>(start.modules);
  const cables = grain<readonly Cable[]>(start.cables);
  const screws = grain<ScrewHead>(start.screws);
  const size = grain<CaseSize>(start.size);
  const cableColor = grain<Color>(start.cableColor);
  const wired = grain<readonly string[]>(start.wired);
  const autowire = grain(start.autowire);
  const powered = grain(false);
  const tripped = grain(false);

  /** The module that powers the rack, if there is one. */
  const supply = derived(modules, (all) => all.find(({ spec }) => supplyIn(spec)));
  /** What the supply gives, if there is one. */
  const rating = () => {
    const unit = supply();
    return unit && supplyIn(unit.spec);
  };
  /** The modules that have power, which are the ones that sound: the supply too. */
  const live = derived(combined([modules, wired]), ([all, plugged]) => {
    const unit = supply();
    const fed = ({ id, spec }: RackModule) =>
      id === unit?.id || !needsPower(spec) || plugged.includes(id);

    return unit ? all.filter(fed) : [];
  });
  /** What they draw between them, in mA. */
  const load = derived(live, (all) => all.reduce((sum, { spec }) => sum + moduleDraw(spec), 0));
  const overloaded = () => {
    const unit = rating();
    return unit !== undefined && load() > unit.capacity * TRIP_AT;
  };

  /** How badly the supply would brown out under that load. */
  const strain = derived(load, (drawn) => {
    const unit = rating();
    return unit ? strainOf({ load: drawn, capacity: unit.capacity }) : 0;
  });
  /** How badly it does: nothing browns out without power. */
  const brownout = derived(combined([strain, powered]), ([amount, on]) => (on ? amount : 0));

  // Follows every knob and place of every module there is, whichever those are.
  const states = flattened(
    derived(modules, (all) =>
      combined(all.flatMap(({ values, at }) => [at, ...Object.values(values)])),
    ),
  );
  /** The rack as plain data, kept current: what to save. */
  const patch = derived(
    combined([modules, cables, screws, size, cableColor, wired, autowire, states]),
    () =>
      written({
        modules: modules(),
        cables: cables(),
        screws: screws(),
        size: size(),
        cableColor: cableColor(),
        wired: wired(),
        autowire: autowire(),
      }),
  );

  /** What takes up room, as it is now. */
  const occupants = () => modules().map(({ id, spec, at }) => ({ id, spec, at: at() }));

  /**
   * Brings the headers in line with the modules and the supply there are, plugging
   * in what is not yet if the rack wires itself.
   */
  const rewire = () => {
    const unit = supply();
    const ids = modules()
      .filter(({ id, spec }) => id !== unit?.id && needsPower(spec))
      .map(({ id }) => id);
    const headers = rating()?.headers ?? 0;
    wired.update((plugged) => plugIn({ ids, wired: plugged, headers, auto: autowire() }));
  };

  /** Plugs a module's power cable into a header of the supply. */
  const connectPower = (id: string, header: number) => {
    const known =
      id !== supply()?.id &&
      modules().some((module) => module.id === id && needsPower(module.spec));
    if (known) wired.update((plugged) => plugHeader({ wired: plugged, id, header }));
  };

  const disconnectPower = (id: string) =>
    wired.update((plugged) => plugHeader({ wired: plugged, id }));

  const setAutowire = (on: boolean) => {
    autowire.set(on);
    rewire();
  };

  /** Pulls whatever is patched into an input. */
  const unplug = (input: Plug) =>
    cables.update((current) => current.filter(({ to }) => !isSamePlug(to, input)));

  /** Patches a cable, replacing the one its input may already hold. */
  const plug = (cable: Cable) =>
    cables.update((current) => [...current.filter(({ to }) => !isSamePlug(to, cable.to)), cable]);

  /**
   * Puts a module in the first room there is, adding a row to a full case. A
   * rack has one supply, so another takes the place of the one there is.
   */
  const add = (module: Omit<PatchModule, 'id' | 'at'>) => {
    const old = supplyIn(module.spec) && supply();
    const others = occupants().filter(({ id }) => id !== old?.id);
    const stays =
      old &&
      fits({ occupant: { id: old.id, spec: module.spec, at: old.at() }, others, size: size() });
    const at = stays ? old.at() : freePlace({ spec: module.spec, others, size: size() });
    const added = createRackModule({ ...module, id: crypto.randomUUID(), at });

    size.update(({ hp, rows }) => ({ hp, rows: Math.max(rows, at.row + 1) }));
    modules.update((all) => [...all.filter(({ id }) => id !== old?.id), added]);
    rewire();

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

  /** Gives one cable a colour of its own. */
  const recolor = (cable: Cable, color: Color) =>
    cables.update((all) => all.map((other) => (other === cable ? { ...cable, color } : other)));

  /** Takes a module out, its cables first, so none is left without an end. */
  const remove = (id: string) => {
    cables.update((all) => all.filter(({ from, to }) => from.module !== id && to.module !== id));
    const wasSupply = supply()?.id === id;
    disconnectPower(id);
    modules.update((all) => all.filter((module) => module.id !== id));
    // Without its supply nothing is plugged into anything; otherwise a header may
    // have come free for what was waiting.
    rewire();
    if (wasSupply) tripped.set(false);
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

  /**
   * Brings the rack back to how it was. Modules that are still the same stay as
   * they are, and so keep sounding.
   */
  const restore = (next: RackPatch) => {
    const state = opened(next);
    const standing = new Map(modules().map((module) => [module.id, module]));
    const restored = state.modules.map((fresh) => {
      const old = standing.get(fresh.id);
      if (!old || old.spec !== fresh.spec) return fresh;

      old.at.set(fresh.at());
      Object.entries(fresh.values).forEach(([name, value]) => old.values[name]?.set(value()));
      return old;
    });
    const staying = restored.filter((module) => standing.get(module.id) === module);
    const ids = new Set(staying.map(({ id }) => id));

    // What goes is let go of first, its cables before it.
    cables.set(cables().filter(({ from, to }) => ids.has(from.module) && ids.has(to.module)));
    modules.set(staying);
    size.set(state.size);
    modules.set(restored);
    wired.set(state.wired);
    autowire.set(state.autowire);
    cables.set(state.cables);
    screws.set(state.screws);
    cableColor.set(state.cableColor);
  };

  const history = createRackHistory({ patch, restore, delay: settle });

  /** Another of a module, knobs and all. There is only ever one supply. */
  const duplicate = (id: string) => {
    const module = modules().find((other) => other.id === id);
    if (!module || supplyIn(module.spec)) return undefined;

    const { spec, source } = module;
    const values = Object.fromEntries(
      Object.entries(module.values).map(([name, value]) => [name, value()]),
    );

    return add({ spec, values, ...(source !== undefined && { source }) });
  };

  /** Puts the knobs of one module, or of all, back to their defaults. */
  const reset = (id?: string) =>
    modules()
      .filter((module) => id === undefined || module.id === id)
      .forEach(({ spec, values }) =>
        Object.entries(createValues({ spec })).forEach(([name, value]) =>
          values[name]?.set(value()),
        ),
      );

  const unpatch = () => cables.set([]);

  /** Swaps everything for another rack. */
  const replace = (next: RackPatch) => {
    const state = opened(next);
    cables.set([]);
    modules.set([]);
    size.set(state.size);
    autowire.set(state.autowire);
    modules.set(state.modules);
    wired.set(state.wired);
    cables.set(state.cables);
    screws.set(state.screws);
    cableColor.set(state.cableColor);
    // Another rack has no past of its own here.
    history.clear();
  };

  // Holding the way to power off is what being powered means.
  let shutDown: (() => void) | undefined;

  const switchOff = () => {
    shutDown = shutDown && powerOff(shutDown);
    powered.set(false);
  };

  /** Cuts out, as a supply asked for too much does. */
  const trip = () => {
    switchOff();
    tripped.set(true);
  };

  const powerOn = () => {
    const { context, close } = openAudio();
    const stop = startEngine({ modules: live, cables, strain, context, repeat });
    // What is plugged in later can be too much as well.
    const watch = load.subscribe(() => {
      if (overloaded()) trip();
      if (!supply()) switchOff();
    });

    return () => {
      watch();
      stop();
      close();
    };
  };

  /** The switch of the supply. Switching on again resets a trip. */
  const togglePower = () => {
    if (shutDown) return switchOff();
    if (!supply()) return;

    tripped.set(false);
    if (overloaded()) return trip();

    shutDown = powerOn();
    powered.set(true);
  };

  return {
    modules: readonly(modules),
    cables: readonly(cables),
    powered: readonly(powered),
    screws: readonly(screws),
    size: readonly(size),
    cableColor: readonly(cableColor),
    supply,
    wired: readonly(wired),
    autowire: readonly(autowire),
    connectPower,
    disconnectPower,
    setAutowire,
    load,
    brownout,
    tripped: readonly(tripped),
    patch,
    setScrews: (head: ScrewHead) => screws.set(head),
    setCableColor: (color: Color) => cableColor.set(color),
    move,
    resize,
    recolor,
    togglePower,
    plug,
    unplug,
    add,
    remove,
    revise,
    replace,
    duplicate,
    reset,
    unpatch,
    undo: history.undo,
    redo: history.redo,
    canUndo: history.canUndo,
    canRedo: history.canRedo,
  };
};

export type Rack = ReturnType<typeof createRack>;
