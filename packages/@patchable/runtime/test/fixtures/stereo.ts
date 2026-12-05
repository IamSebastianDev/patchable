import type { ModuleSpec } from '@patchable/spec';

/** Right hears Left until a cable occupies it, as on a stereo module. */
export const stereo: ModuleSpec = {
  id: 'Test:Stereo',
  name: 'Stereo',
  creator: 'Test',
  controls: [
    { id: 'left', kind: 'jack', dir: 'in' },
    { id: 'right', kind: 'jack', dir: 'in', normal: 'left' },
    { id: 'out', kind: 'jack', dir: 'out' },
  ],
  nodes: [{ id: 'channels', type: 'channelMerger' }],
  wires: [
    ['left', 'channels.left'],
    ['right', 'channels.right'],
    ['channels.out', 'out'],
  ],
};
