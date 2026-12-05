import { combined, derived, flattened, grain, readonly } from '@grainular/grains';
import {
  isSamePlug,
  needsPower,
  supplyIn,
  TRIP_AT,
  type Cable,
  type CaseStyle,
  type CaseSize,
  type Color,
  type Place,
  type Plug,
  type ProbeReading,
  type ScrewHead,
  type SupplyPower,
  type Wiring,
} from '@patchable/spec';
import { eachFrame } from '../engine/each-frame.js';
import { createRecorder } from '../recording/create-recorder.js';
import { createMidiMappings } from '../midi/create-midi-mappings.js';
import { createRackHistory } from '../history/create-rack-history.js';
import {
  type GamepadSource,
  type MidiSource,
  type SampleStore,
  setGamepadSource,
  setMidiSource,
  setOutputLevel,
  setSampleStore,
} from '@patchable/nodes/factories';
import { startEngine } from '../engine/start-engine.js';
import type { PatchModule, RackPatch } from '../patch/rack-patch.js';
import { createRackModule, type RackModule } from './create-rack-module.js';
import { createValues } from './create-values.js';
import { recallValues } from '../preset/recall-values.js';
import { moduleDraw } from '../power/module-draw.js';
import { plugHeader } from '../power/plug-header.js';
import { plugIn } from '../power/plug-in.js';
import { strainOf } from '../power/strain-of.js';
import { opened } from './opened.js';
import { fits, freePlace, grownFor, placeAt, sized, smallestCase } from './placement.js';

type Options = {
  readonly patch: RackPatch;
  /** Where the sound goes. Injected, so that a rack can also render offline. */
  readonly openAudio: () => { readonly context: BaseAudioContext; readonly close: () => void };
  /** The sounds there are, for modules that play and record them. */
  readonly samples?: SampleStore | undefined;
  /** Where notes come from, for modules that listen for them. */
  readonly midi?: MidiSource | undefined;
  /** The game controllers there are, for modules that are played by one. */
  readonly gamepads?: GamepadSource | undefined;
  /** What drives the LEDs: every screen frame, unless a test says otherwise. */
  readonly repeat?: (tick: () => void) => () => void;
  /** How long the rack is still before that makes a step to undo. */
  readonly settle?: number;
  /** Given each recording of the rack as a WAV file. */
  readonly onRecorded?: (file: Blob) => void;
};

type State = {
  readonly modules: readonly RackModule[];
  readonly cables: readonly Cable[];
  readonly screws: ScrewHead;
  readonly caseStyle: CaseStyle;
  readonly size: CaseSize;
  readonly cableColor: Color;
  readonly cableOpacity: number;
  readonly wired: Wiring;
  readonly autowire: boolean;
};

/** The rack as plain data, as it is at this moment. */
const written = ({ modules, ...rest }: State) => ({
  ...rest,
  modules: modules.map(({ id, spec, source, values, choices, mappings, at }) => ({
    id,
    spec,
    ...(source !== undefined && { source }),
    ...(Object.keys(choices()).length > 0 && { choices: choices() }),
    ...(Object.keys(mappings()).length > 0 && { mappings: mappings() }),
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
  const recorder = createRecorder(options.onRecorded ?? (() => undefined));
  const start = opened(initial, options.samples);
  const modules = grain<readonly RackModule[]>(start.modules);
  const cables = grain<readonly Cable[]>(start.cables);
  const screws = grain<ScrewHead>(start.screws);
  const caseStyle = grain<CaseStyle>(start.caseStyle);
  const size = grain<CaseSize>(start.size);
  const cableColor = grain<Color>(start.cableColor);
  const cableOpacity = grain(start.cableOpacity);
  const wired = grain<Wiring>(start.wired);
  const autowire = grain(start.autowire);
  /** How loud the whole rack is, as a knob stands, from 0 to 1. */
  const volume = grain(1);
  /** Silenced for the moment, whatever the volume. */
  const muted = grain(false);
  /** Lights that only follow a signal are left out, to spare the machine. */
  const performanceMode = grain(false);
  /** The jack listened in on, and what is heard there. */
  const probed = grain<Plug | undefined>(undefined);
  const reading = grain<ProbeReading | undefined>(undefined);

  /** Listens in on a jack, or on none. */
  const probe = (plug?: Plug) => {
    const current = probed();
    // Pointing at the same jack again keeps what has been seen of it.
    if (current && plug ? isSamePlug(current, plug) : current === plug) return;

    probed.set(plug);
  };
  /** The supplies that are switched on, and those that have cut out. */
  const switched = grain<readonly string[]>([]);
  const tripped = grain<readonly string[]>([]);

  /** What each supply there is gives. */
  const units = () =>
    modules().flatMap(({ id, spec }) => {
      const supply = supplyIn(spec);
      return supply ? [{ id, capacity: supply.capacity, headers: supply.headers }] : [];
    });
  const draw = (id: string) => {
    const module = modules().find((other) => other.id === id);
    return module ? moduleDraw(module.spec) : 0;
  };
  /** A supply and what its headers feed. */
  const fedBy = (supply: string) => [supply, ...(wired()[supply] ?? []).filter(Boolean)];

  /** How each supply stands, by its id. */
  const power = derived(combined([modules, wired, switched, tripped]), () =>
    Object.fromEntries(
      units().map(({ id, capacity }): [string, SupplyPower] => {
        const load = fedBy(id).reduce((sum, fed) => sum + draw(fed), 0);
        const powered = switched().includes(id);
        const brownout = powered ? strainOf({ load, capacity }) : 0;

        return [id, { powered, tripped: tripped().includes(id), load, brownout }];
      }),
    ),
  );
  /** The modules that have power, which are the ones that sound. */
  const live = derived(combined([modules, wired, switched]), () => {
    const fed = new Set(switched().flatMap(fedBy));

    return switched().length === 0
      ? []
      : modules().filter(({ id, spec }) => fed.has(id) || !needsPower(spec));
  });
  /** How badly each module's supply browns out. */
  const strain = derived(power, (all) =>
    Object.fromEntries(
      Object.entries(all).flatMap(([supply, { brownout }]) =>
        fedBy(supply).map((id) => [id, brownout] as const),
      ),
    ),
  );
  const overloaded = (supply: string) => {
    const unit = units().find(({ id }) => id === supply);
    return unit !== undefined && power()[supply]!.load > unit.capacity * TRIP_AT;
  };

  // Follows every knob and place of every module there is, whichever those are.
  const states = flattened(
    derived(modules, (all) =>
      combined(
        all.flatMap(({ values, choices, mappings, at }) => [
          at,
          choices,
          mappings,
          ...Object.values(values),
        ]),
      ),
    ),
  );
  /** The rack as plain data, kept current: what to save. */
  const patch = derived(
    combined([
      modules,
      cables,
      screws,
      caseStyle,
      size,
      cableColor,
      cableOpacity,
      wired,
      autowire,
      states,
    ]),
    () =>
      written({
        modules: modules(),
        cables: cables(),
        screws: screws(),
        caseStyle: caseStyle(),
        size: size(),
        cableColor: cableColor(),
        cableOpacity: cableOpacity(),
        wired: wired(),
        autowire: autowire(),
      }),
  );

  /** What takes up room, as it is now. */
  const occupants = () => modules().map(({ id, spec, at }) => ({ id, spec, at: at() }));

  /** The modules a supply can feed. */
  const consumers = () => modules().filter(({ spec }) => !supplyIn(spec) && needsPower(spec));

  /**
   * Brings the headers in line with the modules and supplies there are, plugging
   * in what is not yet if the rack wires itself.
   */
  const rewire = () => {
    const ids = consumers().map(({ id }) => id);
    wired.update((plugged) =>
      plugIn({ units: units(), ids, draw, wired: plugged, auto: autowire() }),
    );
  };

  /** Plugs a module's power cable into a header of a supply. */
  const connectPower = (id: string, supply: string, header: number) => {
    if (!consumers().some((module) => module.id === id)) return;

    wired.update((plugged) => plugHeader({ wired: plugged, id, to: { supply, header } }));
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
   * Puts a module where it is asked for, if there is room there, or else in the
   * first room there is, adding a row to a full case.
   */
  const add = (module: Omit<PatchModule, 'id'>) => {
    const room = { spec: module.spec, others: occupants(), size: size() };
    const at = (module.at && placeAt({ ...room, at: module.at })) ?? freePlace(room);
    const placed = { ...module, id: crypto.randomUUID(), at };
    const added = createRackModule(placed, options.samples);

    size.update((current) => grownFor(current, at, module.spec));
    modules.update((all) => [...all, added]);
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
    const { utility } = size();
    size.set(sized({ hp: Math.max(least.hp, hp), rows: Math.max(least.rows, rows), utility }));
  };

  /**
   * Makes a row one for 1U modules, or for full ones. What was in it no longer
   * fits, and is taken out.
   */
  const setRowUtility = (row: number, utility: boolean) => {
    if (Boolean(size().utility?.includes(row)) === utility) return;

    modules()
      .filter(({ at }) => at().row === row)
      .forEach(({ id }) => remove(id));

    size.update((current) => {
      const others = (current.utility ?? []).filter((other) => other !== row);
      return sized({ ...current, utility: utility ? [...others, row] : others });
    });
  };

  /** Gives one cable a colour of its own. */
  const recolor = (cable: Cable, color: Color) =>
    cables.update((all) => all.map((other) => (other === cable ? { ...cable, color } : other)));

  /** Gives one cable an opacity of its own, or none, to be as the others again. */
  const dim = (cable: Cable, opacity?: number) => {
    const { opacity: _, ...plain } = cable;
    const next = opacity === undefined ? plain : { ...plain, opacity };
    cables.update((all) => all.map((other) => (other === cable ? next : other)));
  };

  // Holding the way to stop the audio is what there being any means.
  let shutDown: (() => void) | undefined;

  const switchOff = (supply: string) => {
    switched.update((all) => all.filter((id) => id !== supply));
    if (switched().length > 0 || !shutDown) return;

    const stop = shutDown;
    shutDown = undefined;
    stop();
  };

  /** Takes a module out, its cables first, so none is left without an end. */
  const remove = (id: string) => {
    cables.update((all) => all.filter(({ from, to }) => from.module !== id && to.module !== id));
    disconnectPower(id);
    // The sound stops with the last supply that was on.
    switchOff(id);
    tripped.update((all) => all.filter((other) => other !== id));
    modules.update((all) => all.filter((module) => module.id !== id));
    // What a supply fed is waiting now, and a header may have come free.
    rewire();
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
    const state = opened(next, options.samples);
    const standing = new Map(modules().map((module) => [module.id, module]));
    const restored = state.modules.map((fresh) => {
      const old = standing.get(fresh.id);
      if (!old || old.spec !== fresh.spec) return fresh;

      old.at.set(fresh.at());
      old.choices.set(fresh.choices());
      old.mappings.set(fresh.mappings());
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
    caseStyle.set(state.caseStyle);
    cableColor.set(state.cableColor);
    cableOpacity.set(state.cableOpacity);
  };

  const history = createRackHistory({ patch, restore, delay: settle });

  const midi =
    options.midi && createMidiMappings({ source: options.midi, modules, act: history.act });

  /** Another of a module, knobs and all, but for the MIDI controls they follow. */
  const duplicate = (id: string) => {
    const module = modules().find((other) => other.id === id);
    if (!module) return undefined;

    const { spec, source } = module;
    const values = Object.fromEntries(
      Object.entries(module.values).map(([name, value]) => [name, value()]),
    );

    const choices = module.choices();

    return add({ spec, values, choices, ...(source !== undefined && { source }) });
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

  /** Recalls panel settings in place, keeping cables and running audio intact. */
  const recallPreset = (id: string, kept: Readonly<Record<string, number>>) => {
    const module = modules().find((other) => other.id === id);
    if (!module) return;

    const { spec, values } = module;
    history.act(() =>
      Object.entries(recallValues({ spec, kept })).forEach(([name, value]) =>
        values[name]?.set(value),
      ),
    );
  };

  /** Swaps everything for another rack. */
  const replace = (next: RackPatch) => {
    const state = opened(next, options.samples);
    cables.set([]);
    modules.set([]);
    size.set(state.size);
    autowire.set(state.autowire);
    modules.set(state.modules);
    wired.set(state.wired);
    cables.set(state.cables);
    screws.set(state.screws);
    caseStyle.set(state.caseStyle);
    cableColor.set(state.cableColor);
    cableOpacity.set(state.cableOpacity);
    // Another rack has no past of its own here.
    history.clear();
  };

  /** Cuts out, as a supply asked for too much does. */
  const trip = (supply: string) => {
    switchOff(supply);
    tripped.update((all) => [...all.filter((id) => id !== supply), supply]);
  };

  // What sounds, while anything does.
  let audio: BaseAudioContext | undefined;

  const startAudio = () => {
    const { context, close } = openAudio();
    audio = context;
    if (options.midi) setMidiSource(context, options.midi);
    if (options.gamepads) setGamepadSource(context, options.gamepads);
    if (options.samples) setSampleStore(context, options.samples);
    const stop = startEngine({
      modules: live,
      cables,
      strain,
      context,
      repeat,
      probe: { probed, reading },
      performanceMode,
    });
    // Squared, so that a turn is heard as evenly as it is made.
    const apply = () => setOutputLevel(context, muted() ? 0 : volume() ** 2);
    apply();
    const follow = combined([volume, muted]).subscribe(apply);
    // What is plugged in later can be too much as well.
    const watch = power.subscribe(() =>
      switched().forEach((id) => {
        if (!units().some((unit) => unit.id === id)) switchOff(id);
        else if (overloaded(id)) trip(id);
      }),
    );

    return () => {
      // The take ends with the sound, while there is still a context to take it from.
      recorder.stop();
      audio = undefined;
      watch();
      follow();
      stop();
      close();
    };
  };

  /** The switch of a supply. Switching on again resets a trip. */
  const togglePower = (supply: string) => {
    if (switched().includes(supply)) return switchOff(supply);
    if (!units().some(({ id }) => id === supply)) return;

    tripped.update((all) => all.filter((id) => id !== supply));
    if (overloaded(supply)) return trip(supply);

    switched.update((all) => [...all, supply]);
    shutDown ??= startAudio();
  };

  /** One switch for all: everything off if anything is on, or else all of it on. */
  const toggleAll = () => {
    const on = switched();
    (on.length > 0 ? on : units().map(({ id }) => id)).forEach(togglePower);
  };

  return {
    midi,
    volume: readonly(volume),
    setVolume: (turned: number) => volume.set(Math.min(1, Math.max(0, turned))),
    toggleAll,
    probe,
    reading: readonly(reading),
    mute: (on: boolean) => muted.set(on),
    setPerformanceMode: (on: boolean) => performanceMode.set(on),
    recording: recorder.recording,
    toggleRecording: () => recorder.toggle(audio),
    /** Whether there is a supply to switch. */
    hasSupply: derived(modules, () => units().length > 0),
    modules: readonly(modules),
    cables: readonly(cables),
    /** Whether anything is switched on. */
    powered: derived(switched, (all) => all.length > 0),
    /** How each supply stands, by its id. */
    power,
    screws: readonly(screws),
    caseStyle: readonly(caseStyle),
    size: readonly(size),
    cableColor: readonly(cableColor),
    cableOpacity: readonly(cableOpacity),
    wired: readonly(wired),
    autowire: readonly(autowire),
    connectPower,
    disconnectPower,
    setAutowire,
    patch,
    setScrews: (head: ScrewHead) => screws.set(head),
    setCaseStyle: (style: CaseStyle) => caseStyle.set(style),
    setCableColor: (color: Color) => cableColor.set(color),
    setCableOpacity: (opacity: number) => cableOpacity.set(opacity),
    move,
    resize,
    setRowUtility,
    recolor,
    dim,
    togglePower,
    plug,
    unplug,
    add,
    remove,
    revise,
    replace,
    duplicate,
    reset,
    recallPreset,
    unpatch,
    undo: history.undo,
    redo: history.redo,
    canUndo: history.canUndo,
    canRedo: history.canRedo,
  };
};

export type Rack = ReturnType<typeof createRack>;
