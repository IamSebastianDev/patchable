import { grain, readonly, type Grain } from '@grainular/grains';
import { createRack, type RackPatch } from '@patchable/rack';
import type { MidiSource, SampleStore } from '@patchable/nodes/factories';

type Preparing = { readonly id: string; readonly signal: AbortSignal };
type Prepared = { readonly patch: RackPatch; readonly samples: SampleStore };
type Options = {
  readonly prepare: (options: Preparing) => Promise<Prepared>;
  readonly openAudio: () => { readonly context: BaseAudioContext; readonly close: () => void };
  readonly volume: Grain<number>;
  readonly silence: () => () => void;
  readonly midi?: MidiSource;
};
type Listening = {
  readonly id: string;
  readonly controller: AbortController;
  readonly close: () => void;
  readonly restore: () => void;
  finish?: () => void;
};

/** A temporary rack owns its audio, never the active patch or the saved library. */
export const createPrelisten = ({ prepare, openAudio, volume, silence, midi }: Options) => {
  const playing = grain<string | undefined>(undefined);
  let listening: Listening | undefined;

  const stop = () => {
    const held = listening;
    if (!held) return;
    listening = undefined;
    playing.set(undefined);
    held.controller.abort();
    held.finish?.();
    held.close();
    held.restore();
  };

  const toggle = async (id: string) => {
    if (listening?.id === id) return stop();
    stop();
    // Open during the button press, before waiting for a community file.
    const audio = openAudio();
    const held: Listening = {
      id,
      controller: new AbortController(),
      close: audio.close,
      restore: silence(),
    };
    listening = held;
    playing.set(id);

    try {
      const prepared = await prepare({ id, signal: held.controller.signal });
      if (listening !== held) return;
      const audition = createRack({
        ...prepared,
        midi,
        openAudio: () => ({ context: audio.context, close: () => undefined }),
      });
      audition.setVolume(volume());
      const unfollow = volume.subscribe(audition.setVolume);
      held.finish = () => {
        unfollow();
        if (audition.powered()) audition.toggleAll();
      };
      audition.toggleAll();
      if (!audition.powered())
        throw new Error('This patch needs a power supply before it can be heard.');
    } catch (error) {
      if (listening !== held) return;
      stop();
      throw error;
    }
  };

  return { playing: readonly(playing), toggle, stop };
};
