import { grain } from '@grainular/grains';
import type { Plug } from '@patchable/spec';
import type { Point } from '../layout/point.js';

export type Probed =
  | { readonly on: 'jack'; readonly plug: Plug }
  /** A cable is heard at the output that feeds it, and shown by the pointer. */
  | { readonly on: 'cable'; readonly plug: Plug; readonly at: Point };

/**
 * What is probed: which jack's tooltip or which point on a cable, passed on to
 * whoever can listen there.
 */
export const createProbing = (onProbe: (plug?: Plug) => void) => {
  /** The jack that shows a probe, as `module.jack`. */
  const jack = grain('');
  const cable = grain<Point | undefined>(undefined);

  const probe = (found?: Probed) => {
    jack.set(found?.on === 'jack' ? `${found.plug.module}.${found.plug.jack}` : '');
    cable.set(found?.on === 'cable' ? found.at : undefined);
    onProbe(found?.plug);
  };

  return { jack, cable, probe };
};
