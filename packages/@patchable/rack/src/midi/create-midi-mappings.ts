import { combined, derived, flattened, grain, readonly, type Grain } from '@grainular/grains';
import type { MidiSource } from '@patchable/nodes/factories';
import type { MidiMapping } from '@patchable/spec';
import type { RackModule } from '../rack/create-rack-module.js';
import { applyCc } from './apply-cc.js';
import { readCc, type CcMessage } from './read-cc.js';

type Options = {
  readonly source: MidiSource;
  readonly modules: Grain<readonly RackModule[]>;
  /** Makes a change one step to undo. */
  readonly act: (change: () => void) => void;
};

type Mappings = Readonly<Record<string, MidiMapping>>;

/**
 * The knobs of a rack that follow MIDI controls, and the learning of which. The
 * devices are only listened to, and so only asked for, while a knob follows one
 * or is learning to.
 */
export const createMidiMappings = ({ source, modules, act }: Options) => {
  // Takes the next control change, while a knob is learning.
  let learner: ((message: CcMessage) => void) | undefined;
  let unlisten: (() => void) | undefined;

  const hear = (device: string, bytes: ArrayLike<number>) => {
    const message = readCc(device, bytes);
    if (!message) return;

    learner?.(message);
    applyCc(modules(), message);
  };

  const stop = () => {
    unlisten?.();
    unlisten = undefined;
  };
  const follow = () => {
    const wanted =
      learner !== undefined || modules().some(({ mappings }) => Object.keys(mappings()).length > 0);
    if (!wanted) return stop();

    unlisten ??= source.listen(hear);
  };

  flattened(derived(modules, (all) => combined(all.map(({ mappings }) => mappings)))).subscribe(
    follow,
  );
  follow();

  const write = (id: string, change: (current: Mappings) => Mappings) => {
    const module = modules().find((other) => other.id === id);
    if (module) act(() => module.mappings.update(change));
  };

  /** Gives a knob the next control that is moved, until cancelled. */
  const learn = (id: string, control: string) => {
    const { promise: learned, resolve } = Promise.withResolvers<void>();
    const refused = grain(false);
    const unwatch = source.watch(() => refused.set(source.refused()));

    const take = ({ device, channel, cc }: CcMessage) => {
      cancel();
      write(id, (current) => ({ ...current, [control]: { device, channel, cc } }));
      resolve();
    };
    const cancel = () => {
      unwatch();
      if (learner !== take) return;

      learner = undefined;
      follow();
    };

    learner = take;
    // Listening anew asks for the devices again, where they were refused before.
    stop();
    follow();
    refused.set(source.refused());

    return { learned, refused: readonly(refused), cancel };
  };

  return {
    learn,
    forget: (id: string, control: string) =>
      write(id, (current) =>
        Object.fromEntries(Object.entries(current).filter(([knob]) => knob !== control)),
      ),
    connected: (device: string) => source.devices().includes(device),
  };
};
