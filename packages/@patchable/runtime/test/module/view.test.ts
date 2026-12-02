import { expect, test } from 'vitest';
import { instantiate } from '../../src/module/instantiate.js';

const spec = {
  id: 'Test:runtime',
  creator: 'Test',
  name: 'Watcher',
  controls: [
    { id: 'in', kind: 'jack', dir: 'in' },
    { id: 'view', kind: 'display' },
    { id: 'blank', kind: 'display' },
  ],
  nodes: [{ id: 'watch', type: 'scope' }],
  wires: [
    ['in', 'watch.a'],
    ['watch.trace', 'view'],
  ],
};

test('gives a display what the node wired to it has seen', async () => {
  const context = new OfflineAudioContext(1, 4800, 48_000);
  const module = instantiate(spec, context);
  const tone = new OscillatorNode(context, { frequency: 200 });
  tone.connect(module.inlet('in').node);
  tone.start();
  await module.ready;

  expect(module.view('view')).toBeUndefined();
  await context.startRendering();
  await new Promise((resolve) => setTimeout(resolve, 200));

  expect(module.view('view')).toMatchObject({ kind: 'traces', points: 256 });
  expect(module.view('blank')).toBeUndefined();
  module.dispose();
});
