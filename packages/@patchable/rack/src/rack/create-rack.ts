import { grain, readonly } from '@grainular/grains';
import { isSamePlug, screwHeads, type Cable, type Plug, type ScrewHead } from '@patchable/spec';
import { eachFrame } from '../engine/each-frame.js';
import { startEngine } from '../engine/start-engine.js';
import type { RackPatch } from '../patch/rack-patch.js';
import { createLevels } from './create-levels.js';
import { createValues } from './create-values.js';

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

/**
 * The state of a rack. Values live here and survive power cycles; the audio is
 * something derived from them that comes and goes.
 */
export const createRack = ({
  patch: { modules: entries, cables: initial, screws: fitted = screwHeads[0] },
  openAudio,
  repeat = eachFrame,
}: Options) => {
  const modules = entries.map(({ id, spec }) => ({
    id,
    spec,
    values: createValues(spec),
    levels: createLevels(spec),
  }));
  const cables = grain(initial);
  const powered = grain(false);
  const screws = grain<ScrewHead>(fitted);

  /** Pulls whatever is patched into an input. */
  const unplug = (input: Plug) =>
    cables.update((current) => current.filter(({ to }) => !isSamePlug(to, input)));

  /** Patches a cable, replacing the one its input may already hold. */
  const plug = (cable: Cable) =>
    cables.update((current) => [...current.filter(({ to }) => !isSamePlug(to, cable.to)), cable]);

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
    modules,
    cables: readonly(cables),
    powered: readonly(powered),
    screws: readonly(screws),
    setScrews: (head: ScrewHead) => screws.set(head),
    togglePower,
    plug,
    unplug,
  };
};

export type Rack = ReturnType<typeof createRack>;
