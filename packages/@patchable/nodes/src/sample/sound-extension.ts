import type { MenuView } from '@patchable/spec';
import type { Extension, Send } from '../instance/processor-node.factory.js';
import { sampleStoreOf } from './sample-store-of.js';

/** What the processor says: what it has recorded. */
type Told = { readonly take: Float32Array };

const isTold = (told: unknown): told is Told =>
  typeof told === 'object' && told !== null && 'take' in told;

/**
 * Binds what to call having no sound picked, and returns what a node that holds
 * sounds does on the main thread: it fetches the sound that is picked and hands
 * it over, offers the sounds there are, and keeps what is recorded.
 */
export const soundExtension =
  (none: string) =>
  (context: BaseAudioContext, send: Send): Extension => {
    const store = sampleStoreOf(context);
    let picked = '';
    // Whether the processor has what is picked.
    let held = false;
    let own: { item: string; value: string } | undefined;
    // The same until something about it changes, so that it is not drawn anew.
    let menu: MenuView | undefined;

    const load = async (id: string) => {
      const found = id ? await store?.read(id) : undefined;
      // Another may have been picked while this one was fetched.
      if (picked !== id) return;

      held = found !== undefined;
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
              { value: '', label: none },
              ...sounds.map(({ id, name }) => ({ value: id, label: name })),
              ...(gone ? [{ value: picked, label: '(missing)' }] : []),
            ],
          },
        ],
      };
    };

    const unwatch = store?.watch(() => {
      menu = undefined;
      // One deleted is let go of, and one that turns up is fetched.
      const there = store.list().some(({ id }) => id === picked);
      if (there !== held) void load(picked);
    });

    return {
      hear: (told) => {
        if (isTold(told)) void keep(told.take);
      },
      choose,
      view: () => (menu ??= offered()),
      chosen: () => {
        const taken = own;
        own = undefined;

        return taken;
      },
      dispose: () => unwatch?.(),
    };
  };
