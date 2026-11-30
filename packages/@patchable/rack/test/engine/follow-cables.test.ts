import { beforeEach, expect, test, vi } from 'vitest';
import { followCables } from '../../src/engine/follow-cables.js';

const pulled = vi.fn<() => void>();
const patched = vi.fn<() => () => void>(() => pulled);

vi.mock('@patchable/runtime', () => ({ patch: () => patched() }));

beforeEach(() => vi.clearAllMocks());

/** What is patched is mocked, so a module need only be there to be named. */
const sync = () => followCables(new Map());
const cable = { from: { module: 'm0', jack: 'out' }, to: { module: 'm1', jack: 'in' } };

test('leaves a cable that only looks different as it is', () => {
  const follow = sync();
  follow([cable]);

  follow([{ ...cable, color: 'teal', opacity: 0.4 }]);

  expect([patched.mock.calls.length, pulled.mock.calls.length]).toEqual([1, 0]);
});

test('pulls a cable that is gone, and patches one that joins elsewhere', () => {
  const follow = sync();
  follow([cable]);

  follow([{ ...cable, to: { module: 'm1', jack: 'other' } }]);

  expect([patched.mock.calls.length, pulled.mock.calls.length]).toEqual([2, 1]);
});
