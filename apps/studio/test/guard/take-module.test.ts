import { afterEach, expect, test, vi } from 'vitest';
import { takeModule } from '../../src/guard/take-module.js';
import { openModuleLink } from '../../src/state/open-module-link.js';

vi.mock('../../src/state/open-module-link.js', () => ({
  openModuleLink: vi.fn<typeof openModuleLink>(),
}));

const original = window.location.href;
const context = (query: Record<string, string>) => ({
  path: '/workshop',
  resolved: '/workshop',
  params: {},
  query,
  redirect: () => {},
});

afterEach(() => {
  window.history.replaceState(window.history.state, '', original);
  vi.resetAllMocks();
});

test('consumes only the module parameter before the file has finished opening', async () => {
  const address = 'https://modules.test/module.json?version=2&name=an%20oscillator';
  const url = new URL('/workshop?keep=yes#anchor', original);
  url.searchParams.set('module', address);
  window.history.replaceState(window.history.state, '', url);
  const opening = Promise.withResolvers<void>();
  vi.mocked(openModuleLink).mockReturnValueOnce(opening.promise);

  const taking = takeModule.handler(context({ module: address, keep: 'yes' }));

  expect(openModuleLink).toHaveBeenCalledWith(address);
  expect(window.location.pathname + window.location.search + window.location.hash).toBe(
    '/workshop?keep=yes#anchor',
  );

  opening.resolve();
  await taking;
  await takeModule.handler(context(Object.fromEntries(new URL(window.location.href).searchParams)));

  expect(openModuleLink).toHaveBeenCalledTimes(1);
});

test('leaves ordinary Workshop visits alone', async () => {
  await takeModule.handler(context({}));

  expect(window.location.href).toBe(original);
  expect(openModuleLink).not.toHaveBeenCalled();
});
