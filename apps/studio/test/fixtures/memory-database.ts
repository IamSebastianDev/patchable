import type { Database } from '../../src/storage/open-database.js';

/** IndexedDB's small application contract, kept in memory for persistence tests. */
export const memoryDatabase = () => {
  const stores = new Map<string, Map<string, unknown>>();
  const store = (name: string) => {
    const entries = stores.get(name) ?? new Map<string, unknown>();
    stores.set(name, entries);
    return entries;
  };
  return {
    all: async (name) => [...store(name).values()],
    get: async (name, id) => store(name).get(id),
    put: async (name, record) => {
      store(name).set(record.id, structuredClone(record));
    },
    remove: async (name, id) => {
      store(name).delete(id);
    },
    clear: async () => {
      stores.clear();
    },
  } satisfies Database;
};
