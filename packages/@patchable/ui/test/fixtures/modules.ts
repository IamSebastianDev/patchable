import { grain } from '@grainular/grains';
import { oscillator, output } from '@patchable/modules';

/** The two modules as the UI receives them, fresh for each test. */
export const createModules = () => [
  { id: 'vco', spec: oscillator, values: { tune: grain(440) }, levels: {} },
  { id: 'out', spec: output, values: { volume: grain(0.2) }, levels: {} },
];
