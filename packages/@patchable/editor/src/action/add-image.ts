import { grain } from '@grainular/grains';
import type { CreateGrain } from '../history/create-grain.js';
import { createControlModel } from '../model/create-control-model.js';
import type { ModuleModel } from '../model/module-model.js';
import { freeId } from './free-id.js';

type Options = {
  readonly model: ModuleModel;
  /** The picture itself, as a data URL. */
  readonly source: string;
  /** Where it was dropped, if it was. */
  readonly at?: { readonly x: number; readonly y: number } | undefined;
  readonly create?: CreateGrain;
};

export const addImage = ({ model: { controls }, source, at, create = grain }: Options) => {
  const id = freeId(controls(), 'image');
  const image = createControlModel({ id, kind: 'image', source, ...at }, create);
  controls.update((all) => [...all, image]);

  return image;
};
