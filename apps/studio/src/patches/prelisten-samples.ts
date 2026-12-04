import { createSampleStore, soundFromText, type SoundText } from '@patchable/rack';
import type { SampleStore } from '@patchable/nodes/factories';

type Options = {
  readonly sounds: Readonly<Record<string, SoundText>>;
  readonly library: SampleStore;
};

/** Sounds carried by a community file are held only for this listening session. */
export const prelistenSamples = async ({ sounds, library }: Options) => {
  const temporary = createSampleStore({
    kept: Promise.resolve(
      Object.entries(sounds).map(([id, sound]) => Object.assign(soundFromText(sound), { id })),
    ),
  });
  await temporary.ready;
  return {
    ...temporary,
    list: () => [...library.list(), ...temporary.list()],
    read: async (id: string) => (await temporary.read(id)) ?? library.read(id),
    watch: (changed: () => void) => {
      const own = temporary.watch(changed);
      const other = library.watch(changed);
      return () => {
        own();
        other();
      };
    },
  };
};
