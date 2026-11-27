import type { RackModule } from '../panel/rack-module.js';
import type { Plug } from './cable.js';

/** Binds the modules, and answers which way a jack points. */
export const jackDirection = (modules: readonly RackModule[]) => (plug: Plug) => {
  const module = modules.find(({ id }) => id === plug.module);
  const control = module?.spec.controls.find(({ id }) => id === plug.jack);

  return control?.kind === 'jack' ? control.dir : undefined;
};
