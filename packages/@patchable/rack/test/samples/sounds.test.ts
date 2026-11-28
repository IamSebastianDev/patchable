import { expect, test } from 'vitest';
import { createSampleStore } from '../../src/samples/create-sample-store.js';
import { soundFromText, soundToText } from '../../src/samples/sound-text.js';

test('writes a sound as text and reads it back', () => {
  const data = Float32Array.from({ length: 50_000 }, (_, at) => Math.sin(at / 20));
  const back = soundFromText(soundToText({ name: 'Tone', rate: 48_000, data }));

  expect([back.name, back.rate, back.data.length]).toEqual(['Tone', 48_000, 50_000]);
  expect(Math.max(...back.data.map((value, at) => Math.abs(value - data[at]!)))).toBeLessThan(
    0.0001,
  );
});

test('keeps sounds under their ids, tells of them and lists them by name', async () => {
  const kept: string[] = [];
  const store = createSampleStore({ keep: async ({ name }) => void kept.push(name) });
  let changes = 0;
  store.watch(() => (changes += 1));
  const data = new Float32Array(4);

  const id = await store.add({ name: 'Take 10', data, rate: 48_000 });
  await store.add({ name: 'Take 2', data, rate: 48_000 }, 'two');

  expect(store.list().map(({ name }) => name)).toEqual(['Take 2', 'Take 10']);
  expect([store.peek(id)?.name, (await store.read('two'))?.name]).toEqual(['Take 10', 'Take 2']);
  expect([changes >= 2, kept]).toEqual([true, ['Take 10', 'Take 2']]);
});

test('renames a sound under the same id, and throws one away', async () => {
  const dropped: string[] = [];
  const store = createSampleStore({ drop: async (id) => void dropped.push(id) });
  await store.add({ name: 'Take 1', data: new Float32Array(4), rate: 48_000 }, 'one');

  await store.rename('one', 'Kick');
  expect(store.list()).toEqual([{ id: 'one', name: 'Kick' }]);

  await store.remove('one');
  expect([store.list(), store.peek('one'), dropped]).toEqual([[], undefined, ['one']]);
});

test('lists what is built in first, fetching each once, and again if that fails', async () => {
  const sound = { name: 'Clap', data: new Float32Array(2), rate: 48_000 };
  let fetches = 0;
  const load = async () => {
    fetches += 1;
    if (fetches === 1) throw new Error('offline');

    return sound;
  };
  const store = createSampleStore({ builtIn: [{ id: 'builtin:clap', name: 'Clap', load }] });
  await store.add({ ...sound, name: 'Aaa' }, 'own');

  expect(store.list()).toEqual([
    { id: 'builtin:clap', name: 'Clap', fixed: true },
    { id: 'own', name: 'Aaa' },
  ]);
  expect(fetches).toBe(0);
  expect(await store.read('builtin:clap')).toBeUndefined();
  expect(await store.read('builtin:clap')).toBe(sound);
  expect([await store.read('builtin:clap'), fetches]).toEqual([sound, 2]);
  // Not carried in a patch file, as every app has it.
  expect(store.peek('builtin:clap')).toBeUndefined();
});
