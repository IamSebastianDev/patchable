import { type BuiltInSample, readSound } from '@patchable/rack';

/** A sound that comes with the app, fetched and decoded when first asked for. */
const sound = (id: string, name: string, url: URL): BuiltInSample => ({
  id: `builtin:${id}`,
  name,
  load: async () => {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`No sound at ${url.pathname}.`);

    const file = new File([await response.blob()], name);
    return { ...(await readSound(file)), name };
  },
});

// Each address is written out, as only then is the file taken along by a build.
// Where they come from is said in `../sounds/CREDITS.md`.
export const builtInSounds: readonly BuiltInSample[] = [
  sound('kick', 'Bass drum', new URL('../sounds/kick.wav', import.meta.url)),
  sound('snare', 'Snare', new URL('../sounds/snare.wav', import.meta.url)),
  sound('hat', 'Closed hat', new URL('../sounds/hat.wav', import.meta.url)),
  sound('clap', 'Clap', new URL('../sounds/clap.wav', import.meta.url)),
  sound('glock', 'Glockenspiel C5', new URL('../sounds/glock.wav', import.meta.url)),
  sound('piano', 'Piano C4', new URL('../sounds/piano.wav', import.meta.url)),
  sound('harp', 'Harp C5', new URL('../sounds/harp.wav', import.meta.url)),
  sound('cello', 'Cello C3', new URL('../sounds/cello.wav', import.meta.url)),
  sound('rain', 'Rain', new URL('../sounds/rain.ogg', import.meta.url)),
  sound('birds', 'Birds', new URL('../sounds/birds.ogg', import.meta.url)),
  sound('voice', 'Spoken sentence', new URL('../sounds/voice.ogg', import.meta.url)),
];
