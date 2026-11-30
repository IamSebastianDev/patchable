import { announce, showLoading } from '@patchable/ui';
import { moduleDefinition } from '../share/module-definition.js';
import { readModuleUrl } from '../share/read-module-url.js';
import { editor } from './editor.js';
import { library } from './library.js';
import { mayRun } from './may-run.js';
import { openModule } from './open-module.js';

/** Download, validate, and find an owned definition before asking the user anything. */
const prepare = async (address: string, signal: AbortSignal) => {
  const read = await readModuleUrl(address, signal);
  if (!read.spec || signal.aborted) return { ...read, source: undefined };

  // Reuse the saved definition, preferring the one already being edited when
  // several copies exist. The existing opener preserves that entry's edits.
  const definition = moduleDefinition(read.spec);
  const owned = library.modules().filter(({ spec: kept }) => moduleDefinition(kept) === definition);
  const saved = owned.find(({ id }) => id === editor.saved().id) ?? owned[0];

  return { ...read, source: saved?.id };
};

/** Nothing in the current Workshop changes until the linked module is accepted. */
export const openModuleLink = async (address: string) => {
  const loading = showLoading({
    caption: 'Opening module',
    message: 'Downloading the module and preparing it for the Workshop.',
  });
  const { spec, message, source } = await prepare(address, loading.signal).finally(loading.close);
  if (loading.signal.aborted) return;

  if (!spec) {
    await announce({ caption: 'Module link', message });
    return;
  }

  if (!(await mayRun([spec]))) return;
  await openModule({ spec, source });
};
