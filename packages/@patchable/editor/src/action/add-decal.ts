import { grain } from '@grainular/grains';
import type { DecalShape } from '@patchable/spec';
import type { CreateGrain } from '../history/create-grain.js';
import { createControlModel } from '../model/create-control-model.js';
import type { ModuleModel } from '../model/module-model.js';
import { freeId } from './free-id.js';

type Options = {
  readonly model: ModuleModel;
  readonly shape: DecalShape;
  readonly create?: CreateGrain;
};

export const addDecal = ({ model: { controls }, shape, create = grain }: Options) => {
  const id = freeId(controls(), 'decal');
  const decal = createControlModel({ id, kind: 'decal', shape }, create);
  controls.update((all) => [...all, decal]);

  return decal;
};
