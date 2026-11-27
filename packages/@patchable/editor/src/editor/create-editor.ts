import { grain, readonly } from '@grainular/grains';
import { createBench } from '../bench/create-bench.js';
import { createDraft } from '../draft/create-draft.js';
import { library } from '../library/library.js';
import { addControl, type Part } from '../transform/add-control.js';
import { addNode } from '../transform/add-node.js';
import { removeControl } from '../transform/remove-control.js';
import { removeNode } from '../transform/remove-node.js';
import { renameControl } from '../transform/rename-control.js';
import { renameNode } from '../transform/rename-node.js';
import type { Selection } from './selection.js';

type Options = {
  readonly openAudio: Parameters<typeof createBench>[0]['openAudio'];
};

type Renaming = {
  readonly part: Selection['part'];
  readonly from: string;
  readonly to: string;
};

/** Controls and nodes are removed and renamed alike, each in their own list. */
const parts = {
  control: { list: 'controls', remove: removeControl, rename: renameControl },
  node: { list: 'nodes', remove: removeNode, rename: renameNode },
} as const;

/** The state of the workshop: the draft, what is selected, and the test bench. */
export const createEditor = ({ openAudio }: Options) => {
  const draft = createDraft(library['oscillator']!);
  const bench = createBench({ preview: draft.preview, openAudio });
  const selection = grain<Selection | undefined>(undefined);
  /** The panel in front, or the logic board behind it. */
  const side = grain<'front' | 'back'>('front');

  const select = (next: Selection | undefined) => selection.set(next);

  /** Starts a draft as a copy of something in the library. */
  const open = (name: string) => {
    select(undefined);
    draft.load(structuredClone(library[name]!));
  };

  const show = (next: 'front' | 'back') => {
    select(undefined);
    side.set(next);
  };

  /** Whatever an edit appended gets selected, so it can be adjusted right away. */
  const selectAdded = (part: Selection['part'], edit: Parameters<typeof draft.edit>[0]) => {
    const { list } = parts[part];
    const before = draft.spec()[list].length;
    draft.edit(edit);

    const items = draft.spec()[list];
    if (items.length > before) select({ part, id: items.at(-1)!.id });
  };

  const add = (part: Part) => selectAdded('control', addControl(part));
  const insert = (type: string) => selectAdded('node', addNode(type));

  const removeSelected = () => {
    const current = selection();
    if (!current) return;

    select(undefined);
    draft.edit(parts[current.part].remove(current.id));
  };

  /** Renames a control or node, keeping it selected under its new name. */
  const rename = ({ part, from, to }: Renaming) => {
    const { list, rename: renamed } = parts[part];
    draft.edit(renamed({ from, to }));

    if (draft.spec()[list].some(({ id }) => id === to)) select({ part, id: to });
  };

  return {
    draft,
    bench,
    selection: readonly(selection),
    side: readonly(side),
    library: Object.keys(library),
    select,
    open,
    show,
    add,
    insert,
    removeSelected,
    rename,
  };
};

export type Editor = ReturnType<typeof createEditor>;
