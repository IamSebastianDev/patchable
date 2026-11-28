import { combined, derived, grain } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import { blankModule, existingModules } from '@patchable/editor';
import { FolderOpen, Plus, Save, SaveAll, Trash2 } from 'lucide';
import { Inspector } from '../inspector/inspector.component.js';
import { openDialog } from '../dialog/open-dialog.js';
import { Icon } from '../shared/icon.component.js';
import { mayLeave } from '../workshop/may-leave.js';
import { newModuleDialog } from '../workshop/new-module.dialog.js';
import { openModuleDialog } from '../workshop/open-module.dialog.js';
import type { WorkshopProps } from '../workshop/workshop-props.js';
import { Collapsible } from './collapsible.component.js';
import { HistoryButtons } from './history-buttons.component.js';
import { sections } from './sections.js';
import './sidebar.component.css';

/**
 * The properties of what is selected, a section, and a rail on the window's edge
 * to pick it. The two scroll apart, so a long list of parts never pushes the
 * properties out of sight. Every section is kept and only hidden, so that what is
 * folded, scrolled or typed in stays as it was.
 */
export const Sidebar = (props: WorkshopProps) => {
  const { editor, library, onSave, onDeleteModule, usedBy } = props;
  const shown = grain('design');
  const inspecting = new Set(sections.filter(({ inspects }) => inspects).map(({ name }) => name));
  // Problems are counted on the rail, as their section may be out of sight.
  const problems = derived(editor.issues, ({ length }) => (length > 0 ? String(length) : ''));

  // Nothing to save, or nothing that could be read back.
  const idle = derived(
    combined([editor.unsaved, editor.issues]),
    ([unsaved, issues]) => !unsaved || issues.some(({ severity }) => severity === 'error'),
  );

  const startNew = async () => {
    const chosen = await openDialog(newModuleDialog, {
      caption: 'New module',
      props: { blank: blankModule, existing: existingModules, library },
    });
    if (chosen && (await mayLeave({ editor, onSave }))) editor.start(chosen.spec, chosen.id);
  };

  const openExisting = async () => {
    const chosen = await openDialog(openModuleDialog, {
      caption: 'Open a module',
      props: { existing: existingModules, library, onDeleteModule, usedBy },
    });
    if (chosen && (await mayLeave({ editor, onSave }))) editor.start(chosen.spec, chosen.id);
  };

  /** Saves what is open as a module of its own, leaving the one it came from. */
  const saveCopy = async () => {
    const spec = editor.spec();
    editor.start({ ...spec, name: `${spec.name} copy` });
    await onSave();
  };
  const broken = derived(editor.issues, (issues) =>
    issues.some(({ severity }) => severity === 'error'),
  );

  return html`
    <aside
      class="bg-surface border-line flex max-h-1/2 min-h-0 w-full border-t lg:max-h-none lg:w-auto lg:border-t-0 lg:border-l"
      data-part="aside"
    >
      <!-- Kept once, beside whichever section edits what is selected. -->
      <div
        class="border-line min-w-0 flex-1 overflow-y-auto border-r lg:w-80 lg:flex-none"
        data-part="properties"
        hidden="${derived(shown, (current) => !inspecting.has(current))}"
      >
        ${Collapsible({ title: 'Properties', children: Inspector(props) })}
      </div>
      <div class="min-w-0 flex-1 overflow-y-auto lg:w-72 lg:flex-none">
        ${sections.map(
          ({ name, groups }) => html`
            <div data-panel="${name}" hidden="${derived(shown, (current) => current !== name)}">
              ${groups.map(({ title, content }) =>
                Collapsible({ title, children: content(props) }),
              )}
            </div>
          `,
        )}
      </div>
      <nav class="border-line flex flex-col gap-1 overflow-y-auto border-l p-1.5">
        <button
          type="button"
          class="rail-button"
          title="New module"
          data-part="new"
          ${on('click', () => void startNew())}
        >
          ${Icon({ src: Plus })}
        </button>
        <button
          type="button"
          class="rail-button"
          title="Open a module"
          data-part="open"
          ${on('click', () => void openExisting())}
        >
          ${Icon({ src: FolderOpen })}
        </button>
        <button
          type="button"
          class="rail-button"
          title="Save to your library"
          data-part="save"
          data-unsaved="${editor.unsaved}"
          disabled="${idle}"
          ${on('click', () => void onSave())}
        >
          ${Icon({ src: Save })}
        </button>
        <button
          type="button"
          class="rail-button"
          title="Save as a copy"
          data-part="save-copy"
          disabled="${broken}"
          ${on('click', () => void saveCopy())}
        >
          ${Icon({ src: SaveAll })}
        </button>
        ${HistoryButtons({ editor })}
        <hr class="border-line m-0 mb-1 border-0 border-t" />
        ${sections.map(
          ({ name, title, icon }) => html`
            <button
              type="button"
              class="rail-button"
              title="${title}"
              data-section="${name}"
              data-shown="${derived(shown, (current) => current === name)}"
              ${on('click', () => shown.set(name))}
            >
              ${Icon({ src: icon })}
              <span class="text-danger absolute top-0 right-0.5 text-label">
                ${name === 'source' ? problems : ''}
              </span>
            </button>
          `,
        )}
        <button
          type="button"
          class="rail-button"
          title="Delete the selection"
          data-part="remove"
          disabled="${derived(editor.chosen, (all) => all.length === 0)}"
          ${on('click', editor.removeSelected)}
        >
          ${Icon({ src: Trash2 })}
        </button>
      </nav>
    </aside>
  `;
};
