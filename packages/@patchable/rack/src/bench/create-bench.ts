import { derived, grain, readonly, type Grain } from '@grainular/grains';
import {
  type GamepadSource,
  type MidiSource,
  type SampleStore,
  setGamepadSource,
  setMidiSource,
  setOutputLevel,
  setSampleStore,
} from '@patchable/nodes/factories';
import { isSamePlug, type Cable, type Fault, type ModuleSpec, type Plug } from '@patchable/spec';
import { eachFrame } from '../engine/each-frame.js';
import { startEngine } from '../engine/start-engine.js';
import { createRackModule, type RackModule } from '../rack/create-rack-module.js';
import { fittingCables } from '../rack/fitting-cables.js';
import { benchSpec } from './bench-spec.js';

type Options = {
  /** Where the sound goes. Injected, so that a bench can also render offline. */
  readonly openAudio: () => { readonly context: BaseAudioContext; readonly close: () => void };
  /** How loud, as the rack's volume stands. */
  readonly volume: Grain<number>;
  readonly repeat?: (tick: () => void) => () => void;
  /** Where notes come from, for modules that listen for them. */
  readonly midi?: MidiSource | undefined;
  /** The game controllers there are, for modules that are played by one. */
  readonly gamepads?: GamepadSource | undefined;
  /** The sounds there are, for modules that play and record them. */
  readonly samples?: SampleStore | undefined;
};

const placed = { row: 0, x: 0 };
const codeOf = ({ nodes }: ModuleSpec) =>
  Object.fromEntries(nodes.map(({ id, code }) => [id, code]));
const kept = ({ values }: RackModule) =>
  Object.fromEntries(Object.entries(values).map(([name, value]) => [name, value()]));

/**
 * A rack of two for trying a module out: the bench's own sources, and the module,
 * patched to each other by hand. Needs no supply. Cables and knobs are kept from
 * one run to the next, and none of it is part of the module.
 */
export const createBench = (options: Options) => {
  const { openAudio, volume, repeat = eachFrame, midi, gamepads, samples } = options;
  const rail = createRackModule({ id: 'bench', spec: benchSpec, at: placed });
  const module = grain<RackModule | undefined>(undefined);
  const cables = grain<readonly Cable[]>([]);
  // What the running module's nodes run, and what is wrong with it.
  const code = grain<Readonly<Record<string, string | undefined>>>({});
  const faults = grain<Readonly<Record<string, Fault>>>({});
  // What the module's knobs stood at when it last ran.
  let values: Readonly<Record<string, number>> = {};
  // And what was picked on its screens.
  let choices: Readonly<Record<string, string>> = {};
  let shutDown: (() => void) | undefined;

  const stop = () => {
    const running = module();
    if (running) {
      values = kept(running);
      choices = running.choices();
    }

    shutDown?.();
    shutDown = undefined;
    module.set(undefined);
  };

  const start = (spec: ModuleSpec) => {
    stop();
    code.set(codeOf(spec));

    const draft = createRackModule({ id: 'draft', spec, at: placed, values, choices }, samples);
    // What has lost its jack since the last run has nowhere to go.
    cables.set(fittingCables({ modules: [rail, draft], cables: cables() }));

    const { context, close } = openAudio();
    if (midi) setMidiSource(context, midi);
    if (gamepads) setGamepadSource(context, gamepads);
    if (samples) setSampleStore(context, samples);
    const unplugged = grain<Readonly<Record<string, number>>>({});
    const end = startEngine({
      modules: grain([rail, { ...draft, code, faults }]),
      cables,
      strain: unplugged,
      context,
      repeat,
    });
    const apply = (turned: number) => setOutputLevel(context, turned * turned);
    apply(volume());
    const follow = volume.subscribe(apply);

    shutDown = () => {
      follow();
      end();
      close();
    };
    module.set(draft);
  };

  /** Hands the running module its code as the spec now has it. */
  const rewrite = (spec: ModuleSpec) => code.set(codeOf(spec));

  /** Patches a cable, replacing the one its input may already hold. */
  const plug = (cable: Cable) =>
    cables.update((all) => [...all.filter(({ to }) => !isSamePlug(to, cable.to)), cable]);

  const unplug = (input: Plug) =>
    cables.update((all) => all.filter(({ to }) => !isSamePlug(to, input)));

  /** Forgets how the last module was patched, for another one. */
  const clear = () => {
    cables.set([]);
    values = {};
    choices = {};
  };

  return {
    rail,
    /** The module as it runs, or none while stopped. */
    module: readonly(module),
    running: derived(module, (found) => found !== undefined),
    cables: readonly(cables),
    plug,
    unplug,
    clear,
    start,
    stop,
    rewrite,
    faults: readonly(faults),
  };
};
