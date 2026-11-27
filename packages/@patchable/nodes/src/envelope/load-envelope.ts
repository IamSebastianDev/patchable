import { envelopeSource } from './envelope.processor.js';

const loaded = new WeakMap<BaseAudioContext, Promise<void>>();

const load = async (context: BaseAudioContext) => {
  const url = URL.createObjectURL(new Blob([envelopeSource], { type: 'text/javascript' }));

  try {
    await context.audioWorklet.addModule(url);
  } finally {
    URL.revokeObjectURL(url);
  }
};

/** Registers the processor with a context, once however often it is asked for. */
export const loadEnvelope = (context: BaseAudioContext) => {
  const pending = loaded.get(context) ?? load(context);
  loaded.set(context, pending);

  return pending;
};
