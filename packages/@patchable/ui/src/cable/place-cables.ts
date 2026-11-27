import { jackPoints } from '../layout/jack-points.js';
import type { RackModule } from '../panel/rack-module.js';
import type { Cable } from './cable.js';
import { cablePath } from './cable-path.js';

/** Binds the modules, and turns cables into their shapes. */
export const placeCables = (modules: readonly RackModule[]) => {
  const pointOf = jackPoints(modules);

  return (cables: readonly Cable[]) =>
    cables.map(({ from, to }) => cablePath(pointOf(from), pointOf(to)));
};
