const NAME = 'patchable';
const VERSION = 4;
/** What the database holds, one object store each, keyed by `id`. */
const STORES = ['modules', 'patches', 'state', 'samples', 'presets'] as const;

type Store = (typeof STORES)[number];

const settled = <T>(request: IDBRequest<T>) =>
  new Promise<T>((resolve, reject) => {
    request.addEventListener('success', () => resolve(request.result));
    request.addEventListener('error', () => reject(request.error));
  });

const committed = (transaction: IDBTransaction) =>
  new Promise<void>((resolve, reject) => {
    transaction.addEventListener('complete', () => resolve());
    transaction.addEventListener('abort', () => reject(transaction.error));
  });

/**
 * The browser's database, as much of it as is needed. It is IndexedDB rather
 * than local storage because modules carry pictures, and sounds are kept.
 */
export const openDatabase = () => {
  const request = indexedDB.open(NAME, VERSION);
  request.addEventListener('upgradeneeded', () => {
    const { objectStoreNames } = request.result;

    STORES.filter((store) => !objectStoreNames.contains(store)).forEach((store) =>
      request.result.createObjectStore(store, { keyPath: 'id' }),
    );
  });
  const database = settled(request);

  const store = async (name: Store, mode: IDBTransactionMode) =>
    (await database).transaction(name, mode).objectStore(name);

  return {
    /** Empties everything that is kept, all of it or none, and settles once that holds. */
    clear: async () => {
      const transaction = (await database).transaction(STORES, 'readwrite');
      STORES.forEach((name) => transaction.objectStore(name).clear());
      // A request that has succeeded is lost all the same if the page goes first.
      await committed(transaction);
    },
    all: async (name: Store): Promise<unknown[]> =>
      settled((await store(name, 'readonly')).getAll()),
    get: async (name: Store, id: string): Promise<unknown> =>
      settled((await store(name, 'readonly')).get(id)),
    remove: async (name: Store, id: string) => {
      await settled((await store(name, 'readwrite')).delete(id));
    },
    put: async (name: Store, record: { readonly id: string }) => {
      await settled((await store(name, 'readwrite')).put(record));
    },
  };
};

export type Database = ReturnType<typeof openDatabase>;
