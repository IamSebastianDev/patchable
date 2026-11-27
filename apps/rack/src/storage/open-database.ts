const NAME = 'patchable';
const VERSION = 1;
/** What the database holds, one object store each, keyed by `id`. */
const STORES = ['modules'];

const settled = <T>(request: IDBRequest<T>) =>
  new Promise<T>((resolve, reject) => {
    request.addEventListener('success', () => resolve(request.result));
    request.addEventListener('error', () => reject(request.error));
  });

/**
 * The browser's database, as much of it as is needed. It is IndexedDB rather
 * than local storage because modules carry pictures.
 */
export const openDatabase = () => {
  const request = indexedDB.open(NAME, VERSION);
  request.addEventListener('upgradeneeded', () =>
    STORES.forEach((store) => request.result.createObjectStore(store, { keyPath: 'id' })),
  );
  const database = settled(request);

  const store = async (name: string, mode: IDBTransactionMode) =>
    (await database).transaction(name, mode).objectStore(name);

  return {
    all: async (name: string): Promise<unknown[]> =>
      settled((await store(name, 'readonly')).getAll()),
    put: async (name: string, record: { readonly id: string }) => {
      await settled((await store(name, 'readwrite')).put(record));
    },
  };
};

export type Database = ReturnType<typeof openDatabase>;
