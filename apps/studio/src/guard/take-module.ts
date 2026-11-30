import { load } from '@grainular/router';
import { openModuleLink } from '../state/open-module-link.js';

/** Consume a hand-off once, even when it is declined or the page is reloaded. */
export const takeModule = load(async ({ query }) => {
  const address = query['module'];
  if (address === undefined) return;

  const url = new URL(window.location.href);
  url.searchParams.delete('module');
  window.history.replaceState(window.history.state, '', url);

  await openModuleLink(address);
});
