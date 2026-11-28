import type { SampleStore } from './sample-store.js';

const stores = new WeakMap<BaseAudioContext, SampleStore>();

/** Says where the samplers of a context find their sounds. Set before they are made. */
export const setSampleStore = (context: BaseAudioContext, store: SampleStore) =>
  void stores.set(context, store);

export const sampleStoreOf = (context: BaseAudioContext) => stores.get(context);
