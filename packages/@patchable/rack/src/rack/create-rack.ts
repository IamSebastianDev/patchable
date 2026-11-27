import { combined, derived, flattened, grain, readonly } from '@grainular/grains';
import {
  isSamePlug,
  supplies,
  TRIP_AT,
  type Cable,
  type CaseSize,
  type Color,
  type Place,
  type Plug,
  type ScrewHead,
  type Supply,
  type SupplySize,
} from '@patchable/spec';
import { eachFrame } from '../engine/each-frame.js';
import { startEngine } from '../engine/start-engine.js';
import type { PatchModule, RackPatch } from '../patch/rack-patch.js';
import { createRackModule, type RackModule } from './create-rack-module.js';
import { moduleDraw } from '../power/module-draw.js';
import { plugIn } from '../power/plug-in.js';
import { opened } from './opened.js';
import { SUPPLY_ID } from './supply-id.js';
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
  readonly cableColor: Color;
  readonly supply: Supply | undefined;
  readonly wired: readonly string[];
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
export const createRack = ({ patch: initial, openAudio, repeat = eachFrame }: Options) => {
  const start = opened(initial);
  const modules = grain<readonly RackModule[]>(start.modules);
  const cables = grain<readonly Cable[]>(start.cables);
  const screws = grain<ScrewHead>(start.screws);
  const size = grain<CaseSize>(start.size);
  const cableColor = grain<Color>(start.cableColor);
  const supply = grain<Supply | undefined>(start.supply);
  const wired = grain<readonly string[]>(start.wired);
  const powered = grain(false);
  const tripped = grain(false);

  /** The modules that have power, which are the ones that sound. */
  const live = derived(combined([modules, wired, supply]), ([all, plugged, unit]) =>
    unit ? all.filter(({ id }) => plugged.includes(id)) : [],
  );
  /** What they draw between them, in mA. */
  const load = derived(live, (all) => all.reduce((sum, { spec }) => sum + moduleDraw(spec), 0));
  const overloaded = () => {
    const unit = supply();
    return unit !== undefined && load() > supplies[unit.size].capacity * TRIP_AT;
  };

  // Follows every knob and place of every module there is, whichever those are.
  const states = flattened(
    derived(modules, (all) =>
      combined(all.flatMap(({ values, at }) => [at, ...Object.values(values)])),
    ),
  );
  /** The rack as plain data, kept current: what to save. */
  const patch = derived(
    combined([modules, cables, screws, size, cableColor, supply, wired, states]),
    () =>
      written({
        modules: modules(),
        cables: cables(),
        screws: screws(),
        size: size(),
        cableColor: cableColor(),
        supply: supply(),
        wired: wired(),
      }),
  );

  /** What takes up room, as it is now. */
  const occupants = () => {
    const unit = supply();
    const others = modules().map(({ id, spec, at }) => ({ id, spec, at: at() }));

    return unit ? [{ id: SUPPLY_ID, spec: supplies[unit.size], at: unit.at }, ...others] : others;
  };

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
    // Plugged in at once, where the supply has a header left.
    const unit = supply();
    if (unit) {
      wired.update((plugged) =>
        plugged.length < supplies[unit.size].headers ? [...plugged, added.id] : plugged,
      );
    }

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
    wired.update((plugged) => plugged.filter((other) => other !== id));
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
    supply.set(undefined);
    size.set(state.size);
    modules.set(state.modules);
    wired.set(state.wired);
    supply.set(state.supply);
    cables.set(state.cables);
    screws.set(state.screws);
    cableColor.set(state.cableColor);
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
    const stop = startEngine({ modules: live, cables, context, repeat });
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

  /** Fits a supply of a size, or swaps the one there is. Modules are plugged in. */
  const setSupply = (to: SupplySize) => {
    const others = occupants().filter(({ id }) => id !== SUPPLY_ID);
    const spec = supplies[to];
    const old = supply();
    const stays =
      old && fits({ occupant: { id: SUPPLY_ID, spec, at: old.at }, others, size: size() });
    const at = stays ? old.at : freePlace({ spec, others, size: size() });

    size.update(({ hp, rows }) => ({ hp, rows: Math.max(rows, at.row + 1) }));
    wired.set(plugIn({ ids: modules().map(({ id }) => id), wired: wired(), size: to }));
    supply.set({ size: to, at });
  };

  /** Takes the supply out, which leaves nothing powered. */
  const removeSupply = () => {
    supply.set(undefined);
    wired.set([]);
    tripped.set(false);
  };

  /** Moves the supply, if there is room for it there. */
  const moveSupply = (at: Place) => {
    const unit = supply();
    if (!unit) return;

    const occupant = { id: SUPPLY_ID, spec: supplies[unit.size], at };
    if (fits({ occupant, others: occupants(), size: size() })) supply.set({ ...unit, at });
  };

  return {
    modules: readonly(modules),
    cables: readonly(cables),
    powered: readonly(powered),
    screws: readonly(screws),
    size: readonly(size),
    cableColor: readonly(cableColor),
    supply: readonly(supply),
    wired: readonly(wired),
    load,
    tripped: readonly(tripped),
    patch,
    setSupply,
    removeSupply,
    moveSupply,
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
  };
};

export type Rack = ReturnType<typeof createRack>;
