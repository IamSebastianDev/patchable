import type { MenuView, TracesView } from '@patchable/spec';
import type { Extension, Send } from '../instance/processor-node.factory.js';
import { sampleStoreOf } from '../sample/sample-store-of.js';
import { peaks } from './peaks.js';

/** As many columns as a screen has any use for. */
const COLUMNS = 256;

/** What the processor says: where the part and the head are, or what it took down. */
type Told = { readonly marks: readonly number[] } | { readonly take: Float32Array };

const isTold = (told: unknown): told is Told => typeof told === 'object' && told !== null;

/**
 * What a sampler does beside playing: it fetches the sound that is picked and
 * hands it over, offers the sounds there are, draws the one it has, and keeps
 * what is recorded.
 */
export const samplerExtension = (context: BaseAudioContext, send: Send): Extension => {
  const store = sampleStoreOf(context);
  let picked = '';
  let drawn = new Float32Array(0);
  // Whether the processor has what is picked.
  let held = false;
  let marks: readonly number[] = [];
  let own: { item: string; value: string } | undefined;
  // The same until something about them changes, so that nothing is drawn anew.
  let menu: MenuView | undefined;
  let wave: TracesView | undefined;

  const load = async (id: string) => {
    const found = id ? await store?.read(id) : undefined;
    // Another may have been picked while this one was fetched.
    if (picked !== id) return;

    held = found !== undefined;
    drawn = found ? peaks(found.data, COLUMNS) : new Float32Array(0);
    wave = undefined;
    send({ sample: found?.data ?? null, rate: found?.rate ?? context.sampleRate });
  };

  const choose = (item: string, value: string) => {
    if (item !== 'sample' || value === picked) return;

    picked = value;
    menu = undefined;
    void load(value);
  };

  const keep = async (take: Float32Array) => {
    if (!store) return;

    const number = store.list().filter(({ name }) => name.startsWith('Take ')).length + 1;
    const id = await store.add({
      name: `Take ${number}`,
      data: take,
      rate: context.sampleRate,
    });
    choose('sample', id);
    own = { item: 'sample', value: id };
  };

  const hear = (told: unknown) => {
    if (!isTold(told)) return;
    if ('take' in told) return void keep(told.take);

    ({ marks } = told);
    wave = undefined;
  };

  const offered = (): MenuView => {
    const sounds = store?.list() ?? [];
    const gone = picked !== '' && !sounds.some(({ id }) => id === picked);

    return {
      kind: 'menu',
      items: [
        {
          id: 'sample',
          label: 'Snd',
          value: picked,
          accept: 'audio/*',
          manage: 'sounds',
          options: [
            { value: '', label: 'None' },
            ...sounds.map(({ id, name }) => ({ value: id, label: name })),
            ...(gone ? [{ value: picked, label: '(missing)' }] : []),
          ],
        },
      ],
    };
  };

  const drawing = (): TracesView => {
    const points = drawn.length / 2;

    return {
      kind: 'traces',
      points,
      filled: points,
      a: points ? drawn : undefined,
      b: undefined,
      marks: points ? marks : [],
    };
  };

  const unwatch = store?.watch(() => {
    menu = undefined;
    // One deleted is let go of, and one that turns up is fetched.
    const there = store.list().some(({ id }) => id === picked);
    if (there !== held) void load(picked);
  });

  return {
    hear,
    choose,
    view: (port) => (port === 'menu' ? (menu ??= offered()) : (wave ??= drawing())),
    chosen: () => {
      const taken = own;
      own = undefined;

      return taken;
    },
    dispose: () => unwatch?.(),
  };
};
