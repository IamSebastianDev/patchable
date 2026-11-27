import { grain, readonly, type Grain } from '@grainular/grains';
import { createRack, type Rack } from '@patchable/rack';
import type { ModuleSpec } from '@patchable/spec';
import { audioKey } from './audio-key.js';
import { benchPatch } from './bench-patch.js';

type Options = {
  readonly spec: Grain<ModuleSpec>;
  readonly isValid: (spec: ModuleSpec) => boolean;
  /** The grains the knobs on screen turn, so that turning them is heard. */
  readonly valuesOf: (spec: ModuleSpec) => Parameters<typeof benchPatch>[0]['values'];
  readonly openAudio: Parameters<typeof createRack>[0]['openAudio'];
};

/**
 * Keeps a rack around the module, so that it can be listened to. A change that
 * can be heard rebuilds the rack, interrupting the sound; a change of looks, or
 * one that leaves the module invalid, does not.
 */
export const createBench = ({ spec, isValid, valuesOf, openAudio }: Options) => {
  const build = (next: ModuleSpec) =>
    createRack({ patch: benchPatch({ spec: next, values: valuesOf(next) }), openAudio });

  let key = audioKey(spec());
  // Built when first needed: the knobs it listens to may not exist before that.
  let rack: Rack | undefined;
  let latest = spec();

  const powered = grain(false);

  const togglePower = () => {
    rack ??= build(latest);
    rack.togglePower();
    powered.set(rack.powered());
  };

  const rebuild = () => {
    const wasPowered = rack?.powered() ?? false;
    if (wasPowered) rack!.togglePower();

    rack = wasPowered ? build(latest) : undefined;
    rack?.togglePower();
  };

  // Lasts as long as the bench does, which is as long as the editor.
  spec.subscribe((next) => {
    if (!isValid(next)) return;

    latest = next;
    const heard = audioKey(next);
    if (heard === key) return;

    key = heard;
    rebuild();
  });

  return { powered: readonly(powered), togglePower };
};
