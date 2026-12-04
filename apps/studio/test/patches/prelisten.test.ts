import { grain } from '@grainular/grains';
import { createSampleStore, soundToText } from '@patchable/rack';
import { expect, test } from 'vitest';
import { prelistenPatch as starter } from '../fixtures/prelisten-patch.js';
import { createPrelisten } from '../../src/patches/create-prelisten.js';
import { prelistenSamples } from '../../src/patches/prelisten-samples.js';

const samples = createSampleStore();

test('auditions real audio and releases the temporary context and solo when stopped', async () => {
  const context = new OfflineAudioContext(2, 4800, 48000);
  const closed: boolean[] = [];
  const quiet: boolean[] = [];
  const volume = grain(0.5);
  const listening = createPrelisten({
    prepare: async () => ({ patch: starter, samples }),
    openAudio: () => ({
      context,
      close: () => {
        closed.push(true);
      },
    }),
    volume,
    silence: () => {
      quiet.push(true);
      return () => {
        quiet.push(false);
      };
    },
  });
  await listening.toggle('intro');
  expect(listening.playing()).toBe('intro');
  expect(quiet).toEqual([true]);
  const audio = (await context.startRendering()).getChannelData(0);
  expect(audio.some((sample) => Math.abs(sample) > 0.001)).toBe(true);
  listening.stop();
  listening.stop();
  expect(listening.playing()).toBeUndefined();
  expect(closed).toEqual([true]);
  expect(quiet).toEqual([true, false]);
});

test('closing during a download aborts it and cannot start late audio', async () => {
  const prepared = Promise.withResolvers<{ patch: typeof starter; samples: typeof samples }>();
  const signals: AbortSignal[] = [];
  const closed: boolean[] = [];
  const quiet: boolean[] = [];
  const listening = createPrelisten({
    prepare: ({ signal }) => {
      signals.push(signal);
      return prepared.promise;
    },
    openAudio: () => ({
      context: new OfflineAudioContext(2, 4800, 48000),
      close: () => {
        closed.push(true);
      },
    }),
    volume: grain(1),
    silence: () => {
      quiet.push(true);
      return () => {
        quiet.push(false);
      };
    },
  });
  const loading = listening.toggle('remote');
  listening.stop();
  expect(signals[0]?.aborted).toBe(true);
  expect(closed).toEqual([true]);
  prepared.resolve({ patch: starter, samples });
  await loading;
  expect(listening.playing()).toBeUndefined();
  expect(quiet).toEqual([true, false]);
  expect(closed).toEqual([true]);
});

test('a failed audition releases the current rack from solo', async () => {
  const quiet: boolean[] = [];
  const closed: boolean[] = [];
  const listening = createPrelisten({
    prepare: async () => {
      throw new Error('Offline');
    },
    openAudio: () => ({
      context: new OfflineAudioContext(2, 4800, 48000),
      close: () => {
        closed.push(true);
      },
    }),
    volume: grain(1),
    silence: () => {
      quiet.push(true);
      return () => {
        quiet.push(false);
      };
    },
  });
  await expect(listening.toggle('remote')).rejects.toThrow('Offline');
  expect(listening.playing()).toBeUndefined();
  expect(closed).toEqual([true]);
  expect(quiet).toEqual([true, false]);
});

test('starting another audition closes the previous one', async () => {
  const closed: boolean[] = [];
  const listening = createPrelisten({
    prepare: async () => ({ patch: starter, samples }),
    openAudio: () => ({
      context: new OfflineAudioContext(2, 4800, 48000),
      close: () => {
        closed.push(true);
      },
    }),
    volume: grain(1),
    silence: () => () => undefined,
  });
  await listening.toggle('one');
  await listening.toggle('two');
  expect(closed).toEqual([true]);
  expect(listening.playing()).toBe('two');
  await listening.toggle('two');
  expect(listening.playing()).toBeUndefined();
  expect(closed).toEqual([true, true]);
});

test('sounds from a community audition stay outside the saved sound library', async () => {
  const library = createSampleStore();
  const sound = { name: 'A sound', rate: 48000, data: new Float32Array([0.1, 0.2, 0.3]) };
  const temporary = await prelistenSamples({ library, sounds: { field: soundToText(sound) } });
  expect((await temporary.read('field'))?.name).toBe('A sound');
  expect(library.list()).toEqual([]);
  expect(await library.read('field')).toBeUndefined();
});
