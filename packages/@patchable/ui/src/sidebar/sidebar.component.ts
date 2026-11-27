import { derived, grain } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import { blankModule, existingModules, type Editor } from '@patchable/editor';
import { Plus, Trash2 } from 'lucide';
import { openDialog } from '../dialog/open-dialog.js';
import { Icon } from '../shared/icon.component.js';
import { newModuleDialog } from '../workshop/new-module.dialog.js';
import { Collapsible } from './collapsible.component.js';
import { HistoryButtons } from './history-buttons.component.js';
import { sections } from './sections.js';

/**
 * A section, and a rail on the window's edge to pick it. Every section is kept and
 * only hidden, so that what is folded, scrolled or typed in stays as it was.
 */
export const Sidebar = ({ editor }: { readonly editor: Editor }) => {
  const shown = grain('design');
  // Problems are counted on the rail, as their section may be out of sight.
  const problems = derived(editor.issues, ({ length }) => (length > 0 ? String(length) : ''));

  const startNew = async () => {
    const chosen = await openDialog(newModuleDialog, {
      caption: 'New module',
      props: { blank: blankModule, existing: existingModules },
    });
    if (chosen) editor.start(chosen);
  };

  return html`
    <aside
      class="bg-surface border-line flex min-h-0 w-full border-t lg:w-96 lg:border-t-0 lg:border-l"
      data-part="aside"
    >
      <div class="flex min-w-0 flex-1 flex-col">
        <div class="min-h-0 flex-1 overflow-y-auto">
          ${sections.map(
            ({ name, groups }) => html`
              <div data-panel="${name}" hidden="${derived(shown, (current) => current !== name)}">
                ${groups.map(({ title, content }) =>
                  Collapsible({ title, children: content({ editor }) }),
                )}
              </div>
            `,
          )}
        </div>
      </div>
      <nav class="border-line flex flex-col gap-1 border-l p-1.5">
        <button
          type="button"
          class="text-muted hover:text-panel-ink cursor-pointer rounded-md border-0 bg-transparent p-2"
          title="New module"
          data-part="new"
          ${on('click', () => void startNew())}
        >
          ${Icon({ src: Plus })}
        </button>
        ${HistoryButtons({ editor })}
        <hr class="border-line m-0 mb-1 border-0 border-t" />
        ${sections.map(
          ({ name, title, icon }) => html`
            <button
              type="button"
              class="text-muted hover:text-panel-ink data-[shown=true]:bg-button data-[shown=true]:text-accent relative cursor-pointer rounded-md border-0 bg-transparent p-2"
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
          class="text-muted hover:text-danger disabled:text-muted mt-auto cursor-pointer rounded-md border-0 bg-transparent p-2 disabled:cursor-default disabled:opacity-30"
          title="Delete the selection"
          data-part="remove"
          disabled="${derived(editor.selection, (selected) => selected === undefined)}"
          ${on('click', editor.removeSelected)}
        >
          ${Icon({ src: Trash2 })}
        </button>
      </nav>
    </aside>
  `;
};
