import { editor } from './editor.js';
import { library } from './library.js';
import { patches } from './patches.js';
import { rack } from './rack.js';

/** Names what would be missing a module if it were deleted. */
export const usedBy = (id: string) => [
  ...(rack.modules().some(({ source }) => source === id) ? ['the rack'] : []),
  ...patches
    .patches()
    .filter(({ rack: kept }) => kept.modules.some(({ source }) => source === id))
    .map(({ name }) => `“${name}”`),
];

/**
 * Deletes a module from the library. It leaves the rack with it, and one open in
 * the workshop stays there as a module not yet saved.
 */
export const deleteModule = async (id: string) => {
  await library.remove(id);
  rack
    .modules()
    .filter(({ source }) => source === id)
    .forEach((module) => rack.remove(module.id));
  if (editor.saved().id === id) editor.quietly(() => editor.start(editor.spec()));
};
