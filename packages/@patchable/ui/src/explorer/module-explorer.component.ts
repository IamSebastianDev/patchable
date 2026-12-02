import { combined, derived, grain, type Grain } from '@grainular/grains';
import { $each, html } from '@grainular/nord';
import type { ModuleSpec } from '@patchable/spec';
import { Catalog } from '../catalog/catalog.component.js';
import { ModulePreview } from '../catalog/module-preview.component.js';
import { confirmDialog } from '../dialog/confirm.dialog.js';
import { openDialog } from '../dialog/open-dialog.js';
import type { ModuleChoice } from '../rack/module-choice.js';
import { QuickReference } from '../rack/quick-reference.component.js';
import { ModuleDetails, type ModuleActions } from './module-details.component.js';
import './explorer.css';
import { FolderBar } from './folder-bar.component.js';
import type { ModuleFolder } from './module-folder.js';

/** As the catalog sorts. */
const byName = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

type ModuleExplorerProps = ModuleActions & {
  readonly choices: Grain<readonly ModuleChoice[]>;
  /** What is in the rack, by where each module came from. */
  readonly racked: Grain<readonly { readonly source?: string | undefined }[]>;
  readonly draw: (spec: ModuleSpec) => number;
  /** Names what would be missing a module if it were deleted. */
  readonly usedBy: (source: string) => readonly string[];
  readonly folder?: ModuleFolder;
};

/** Every module there is, to look through at length: a shelf, and one up close. */
export const ModuleExplorer = (props: ModuleExplorerProps) => {
  const { choices, racked, draw, usedBy, onDelete, folder } = props;
  const picked = grain('');
  const reference = grain(false);
  // The first on the shelf, which goes by name, until one is picked, and again
  // once the picked one is gone.
  const shown = derived(
    combined([choices, picked]),
    ([all, source]) =>
      all.find((choice) => choice.source === source) ??
      all.toSorted((a, b) => byName.compare(a.spec.name, b.spec.name))[0],
  );

  const remove = async (choice: ModuleChoice) => {
    const users = usedBy(choice.source);
    const warning = users.length > 0 ? ` It is used by ${users.join(', ')}.` : '';
    const sure = await openDialog(confirmDialog, {
      caption: 'Delete module',
      props: {
        message: `Delete “${choice.spec.name}” from your library?${warning}`,
        action: 'Delete',
      },
    });
    if (sure) onDelete(choice);
  };

  const details = (choice: ModuleChoice) =>
    ModuleDetails({
      ...props,
      choice,
      draw: draw(choice.spec),
      onReference: () => reference.set(true),
      racked: derived(racked, (all) => all.filter(({ source }) => source === choice.source).length),
      onDelete: (gone) => void remove(gone),
    });

  return html`
    <main class="explorer font-rack text-panel-ink flex h-full min-h-0 flex-col lg:flex-row">
      <div class="flex min-h-0 min-w-0 flex-1 flex-col">
        ${folder ? FolderBar(folder) : ''}
        <div class="min-h-0 flex-1">
          ${Catalog<ModuleChoice>({
            builtin: derived(choices, (all) => all.filter(({ custom }) => !custom)),
            custom: derived(choices, (all) => all.filter(({ custom }) => custom)),
            onPick: ({ source }) => picked.set(source),
            preview: (spec) => ModulePreview({ spec, most: 0.55, within: 170 }),
            selected: ({ source }) => derived(shown, (choice) => choice?.source === source),
          })}
        </div>
      </div>
      <aside
        class="border-line bg-surface max-h-1/2 shrink-0 overflow-y-auto border-t p-4 lg:max-h-none lg:w-96 lg:border-t-0 lg:border-l"
        data-part="details"
        hidden="${reference}"
      >
        ${$each(derived(shown, (choice) => (choice ? [choice] : []))).$as(details)}
      </aside>
      ${$each(derived(combined([shown, reference]), ([choice, open]) => (open && choice ? [choice] : []))).$as(({ spec }) => QuickReference({ spec, onClose: () => reference.set(false) }))}
    </main>
  `;
};
