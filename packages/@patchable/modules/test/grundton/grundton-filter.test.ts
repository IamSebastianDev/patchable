import { instantiate } from '@patchable/runtime';
import { expect, test } from 'vitest';
import { grundtonFilter } from '../../src/grundton/grundton-filter.js';
import { listen } from '../fixtures/listen.js';
import { offline } from '../fixtures/offline.js';

type Played = {
  readonly tone: number;
  readonly talk: number;
  readonly cutoff?: number;
};

/** How loud a tone comes out. A cutoff of 800 Hz has the mouth say AH. */
const loudness = async ({ tone, talk, cutoff = 800 }: Played) => {
  const context = offline();
  const filter = instantiate(grundtonFilter, context);
  Object.entries({ cutoff, talk, res: 0 }).forEach(([knob, value]) => filter.set(knob, value));
  const inlet = filter.inlet('in');
  inlet.occupy();
  const source = new OscillatorNode(context, { frequency: tone });
  source.connect(inlet.node);
  source.start();
  filter.connect('out', context.destination);
  await filter.ready;

  return (await listen(context, 0.5))[0]!.peak;
};

test('only takes away what lies above while Talk is down', async () => {
  expect(await loudness({ tone: 100, talk: 0 })).toBeGreaterThan(0.9);
  expect(await loudness({ tone: 6000, talk: 0 })).toBeLessThan(0.1);
});

test('speaks with the resonances of a vowel while Talk is up', async () => {
  // AH has its two at 800 and 1200 Hz; far below and above is left out.
  expect(await loudness({ tone: 800, talk: 1 })).toBeGreaterThan(1);
  expect(await loudness({ tone: 100, talk: 1 })).toBeLessThan(0.3);
  expect(await loudness({ tone: 6000, talk: 1 })).toBeLessThan(0.3);
});

test('moves its mouth with the cutoff', async () => {
  // EE, at the top, has a resonance where AH has next to nothing.
  const ah = await loudness({ tone: 2300, talk: 1 });
  const ee = await loudness({ tone: 2300, talk: 1, cutoff: 6400 });

  expect(ee).toBeGreaterThan(ah * 3);
});
