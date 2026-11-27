import { grain, readonly, type Grain } from '@grainular/grains';
import { createRack, type Rack } from '@patchable/rack';
import type { ModuleSpec } from '@patchable/spec';
import { audioKey } from './audio-key.js';
import { benchPatch } from './bench-patch.js';

type Options = {
  readonly preview: Grain<ModuleSpec>;
  readonly openAudio: Parameters<typeof createRack>[0]['openAudio'];
};

/**
 * Keeps a rack around the module being previewed, so that its panel has values
 * to show and can be listened to. A change that can be heard rebuilds the rack,
 * interrupting the sound; a change of looks alone does not.
 */
export const createBench = ({ preview, openAudio }: Options) => {
  const build = (spec: ModuleSpec) => createRack({ patch: benchPatch(spec), openAudio });

  let key = audioKey(preview());
  let rack: Rack = build(preview());

  const powered = grain(false);
  /** What to draw: a spec, together with the values that belong to it. */
  const shown = grain({ spec: preview(), values: rack.modules[0]!.values });

  const togglePower = () => {
    rack.togglePower();
    powered.set(rack.powered());
  };

  const rebuild = (spec: ModuleSpec) => {
    const wasPowered = rack.powered();
    if (wasPowered) rack.togglePower();

    rack = build(spec);
    if (wasPowered) rack.togglePower();
  };

  preview.subscribe((spec) => {
    const next = audioKey(spec);
    if (next !== key) rebuild(spec);

    key = next;
    shown.set({ spec, values: rack.modules[0]!.values });
  });

  return { shown: readonly(shown), powered: readonly(powered), togglePower };
};
