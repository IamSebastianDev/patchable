import { openModule } from './open-module.js';
import { rack } from './rack.js';

/** Takes a module of the rack to the workshop. */
export const editModule = async (id: string) => {
  const module = rack.modules().find((other) => other.id === id);
  if (module) await openModule(module);
};
