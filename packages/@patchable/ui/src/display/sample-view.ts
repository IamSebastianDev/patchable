import type { View } from '@patchable/spec';
import { sampleTraces } from './sample-traces.js';

/**
 * What a display shows on a panel that is not running, by what is wired to it:
 * a switch has nothing chosen and stands blank, a node shows an example.
 */
export const sampleView = (source: 'switch' | 'node' | undefined): View | undefined => {
  if (!source) return undefined;

  return source === 'node' ? sampleTraces : { kind: 'text', text: '····' };
};
