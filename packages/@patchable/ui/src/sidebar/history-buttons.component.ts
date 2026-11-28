import { derived, type Grain } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import type { Editor } from '@patchable/editor';

/** What can be gone back and forth in: a module being edited, or a rack. */
export type History = Pick<Editor, 'canUndo' | 'canRedo' | 'undo' | 'redo'>;
import { Redo2, Undo2 } from 'lucide';
import { Icon } from '../shared/icon.component.js';
import './sidebar.component.css';

type Action = {
  readonly part: string;
  readonly title: string;
  readonly icon: typeof Undo2;
  readonly can: Grain<boolean>;
  readonly run: () => void;
};

const HistoryButton = ({ part, title, icon, can, run }: Action) => html`
  <button
    type="button"
    class="rail-button"
    title="${title}"
    data-part="${part}"
    disabled="${derived(can, (able) => !able)}"
    ${on('click', run)}
  >
    ${Icon({ src: icon })}
  </button>
`;

/** Undo and redo, which the keyboard has as well. */
export const HistoryButtons = ({ editor }: { readonly editor: History }) => {
  const { canUndo, canRedo, undo, redo } = editor;

  return html`
    ${HistoryButton({ part: 'undo', title: 'Undo', icon: Undo2, can: canUndo, run: undo })}
    ${HistoryButton({ part: 'redo', title: 'Redo', icon: Redo2, can: canRedo, run: redo })}
  `;
};
