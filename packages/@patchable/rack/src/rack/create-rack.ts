import { grain, readonly } from '@grainular/grains';
import { startEngine } from '../engine/start-engine.js';
import type { RackPatch } from '../patch/rack-patch.js';
import { createValues } from './create-values.js';

type Options = {
  readonly patch: RackPatch;
  /** Where the sound goes. Injected, so that a rack can also render offline. */
  readonly openAudio: () => { readonly context: BaseAudioContext; readonly close: () => void };
};

/**
 * The state of a rack. Values live here and survive power cycles; the audio is
 * something derived from them that comes and goes.
 */
export const createRack = ({ patch: { modules: entries, cables }, openAudio }: Options) => {
  const modules = entries.map(({ id, spec }) => ({ id, spec, values: createValues(spec) }));
  const powered = grain(false);

  // Holding the way to power off is what being powered means.
  let shutDown: (() => void) | undefined;

  const powerOn = () => {
    const { context, close } = openAudio();
    const stop = startEngine({ modules, cables, context });

    return () => {
      stop();
      close();
    };
  };

  const togglePower = () => {
    if (shutDown) {
      shutDown();
      shutDown = undefined;
    } else {
      shutDown = powerOn();
    }

    powered.set(shutDown !== undefined);
  };

  return { modules, cables, powered: readonly(powered), togglePower };
};

export type Rack = ReturnType<typeof createRack>;
