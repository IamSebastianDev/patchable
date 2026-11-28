const load = async (context: BaseAudioContext, source: string) => {
  const url = URL.createObjectURL(new Blob([source], { type: 'text/javascript' }));

  try {
    await context.audioWorklet.addModule(url);
  } finally {
    URL.revokeObjectURL(url);
  }
};

/**
 * Binds the source of a processor, and returns a function that registers it with
 * a context, once however often it is asked for. The source is text, loaded from
 * a blob, so that there is no file for an app to serve.
 */
export const processorLoader = (source: string) => {
  const loaded = new WeakMap<BaseAudioContext, Promise<void>>();

  return (context: BaseAudioContext) => {
    const pending = loaded.get(context) ?? load(context, source);
    loaded.set(context, pending);

    return pending;
  };
};
