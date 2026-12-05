import type { View } from '@patchable/spec';
import { sampleTraces } from './sample-traces.js';

const picked = (id: string, label: string, value: string) => ({
  id,
  label,
  value,
  options: [{ value, label: value }],
});

const soundMenu: View = { kind: 'menu', items: [picked('sample', 'Snd', 'Live input')] };

const sampleMenu: View = {
  kind: 'menu',
  items: [picked('device', 'In', 'All devices'), picked('channel', 'Ch', 'All')],
};

const gamepadMenu: View = { kind: 'menu', items: [picked('device', 'Pad', 'First found')] };

/**
 * What a display shows on a panel that is not running, by what is wired to it:
 * a switch has nothing chosen and stands blank, a node shows an example.
 */
export const sampleView = (
  source: 'switch' | 'node' | undefined,
  type?: string,
): View | undefined => {
  if (!source) return undefined;
  if (type === 'midi') return sampleMenu;
  if (type === 'gamepad') return gamepadMenu;
  if (type === 'buffer') return soundMenu;

  return source === 'node' ? sampleTraces : { kind: 'text', text: '····' };
};
