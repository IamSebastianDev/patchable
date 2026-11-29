import { grain } from '@grainular/grains';
import { grundtonEnvelope } from '@patchable/modules';
import { expect, test } from 'vitest';
import { grab } from '../fixtures/drag.js';
import { mountRack } from '../fixtures/mount-rack.js';

const withEnvelope = () => {
  const rack = mountRack();
  const play = grain(0);
  const values = {
    play,
    attack: grain(0.01),
    decay: grain(0.2),
    sustain: grain(0.5),
    release: grain(0.3),
    bounce: grain(0),
  };
  rack.modules.set([
    {
      id: 'env',
      spec: grundtonEnvelope,
      at: grain({ row: 0, x: 0 }),
      values,
      levels: { lamp_left: grain(0), lamp_right: grain(0) },
    },
  ]);
  rack.cables.set([]);

  return { ...rack, play };
};

test('holds a button down for as long as it is pressed', async () => {
  const { find, play } = withEnvelope();
  await expect.poll(() => find('[data-part="button"]')).toBeTruthy();
  const button = find('[data-part="button"]');

  const hand = grab(button);
  expect([play(), button.dataset['down']]).toEqual([1, 'true']);

  hand.dropOn(button);
  expect([play(), button.dataset['down']]).toEqual([0, 'false']);
});
