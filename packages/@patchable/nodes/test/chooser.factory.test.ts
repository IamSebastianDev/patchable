import { expect, test } from 'vitest';
import { factories } from '../src/registry.factory.js';
import { offline } from './fixtures/offline.js';

/** When each button goes down, in tenths of a second, and what is read at the end. */
const picked = async (presses: readonly ('a' | 'b')[], banks = 2, output = 'out') => {
  const context = offline(1);
  const node = factories.chooser(context, { banks });
  ['a', 'b'].forEach((button) => {
    const source = new ConstantSourceNode(context, { offset: 0 });
    presses.forEach((pressed, at) => {
      if (pressed !== button) return;

      source.offset.setValueAtTime(1, (at + 1) / 20);
      source.offset.setValueAtTime(0, (at + 1.5) / 20);
    });
    node.inputs[button]!.connect!(source);
    source.start();
  });
  node.outputs[output]!.connect(context.destination);
  await node.ready;

  return (await context.startRendering()).getChannelData(0).at(-1);
};

test('steps through the list of a button, and round again', async () => {
  expect(await picked(['a', 'a', 'a'])).toBe(3);
  expect(await picked(['a', 'a', 'a', 'a', 'a', 'a', 'a', 'a'])).toBe(0);
});

test('goes to the other list at its button, and back to where it was', async () => {
  expect(await picked(['a', 'b'])).toBe(8);
  expect(await picked(['a', 'b', 'b'])).toBe(9);
  expect(await picked(['a', 'b', 'b', 'a'])).toBe(1);
});

test('lights the second list the other way, and has none with one bank', async () => {
  expect(await picked(['b'], 2, 'lamp1')).toBe(-1);
  expect(await picked(['b'], 1, 'out')).toBe(0);
});
