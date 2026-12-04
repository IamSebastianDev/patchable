import { derived, grain } from '@grainular/grains';
import { $each, html, on } from '@grainular/nord';
import { presetControls, type ModulePreset } from '@patchable/spec';
import { Pencil, Trash2 } from 'lucide';
import { createDialog } from '../../dialog/create-dialog.js';
import { openDialog } from '../../dialog/open-dialog.js';
import { confirmDialog } from '../../dialog/confirm.dialog.js';
import { Icon } from '../../shared/icon.component.js';
import type { RackModule } from '../../panel/rack-module.js';
import { namePatchDialog } from '../name-patch.dialog.js';
import type { ModulePresets } from './module-presets.js';

type Props = {
  readonly module: RackModule;
  readonly library: ModulePresets;
  readonly onRecall: (values: Readonly<Record<string, number>>) => void;
};

/** Saves panel settings locally, and recalls them on just the module that opened it. */
export const presetsDialog = createDialog<Props, true>(({ module, library, onRecall }) => {
  const { spec, values } = module;
  const { presets } = library;
  const busy = grain(false);
  const error = grain('');
  const entries = derived(presets, (all) => all.filter(({ moduleId }) => moduleId === spec.id));

  const perform = async (action: () => Promise<void>) => {
    if (busy()) return;
    busy.set(true);
    error.set('');
    try {
      await action();
    } catch {
      error.set('The preset could not be changed. Please try again.');
    } finally {
      busy.set(false);
    }
  };

  const save = (event: SubmitEvent) => {
    event.preventDefault();
    if (!(event.target instanceof HTMLFormElement)) return;
    const field = event.target.elements.namedItem('name');
    if (!(field instanceof HTMLInputElement)) return;
    const name = field.value.trim();
    if (!name) return;

    const settings = Object.fromEntries(presetControls(spec).map(({ id }) => [id, values[id]!()]));

    void perform(async () => {
      await library.save({ moduleId: spec.id, name, values: settings });
      field.value = '';
    });
  };

  const rename = async ({ id, name }: ModulePreset) => {
    const next = await openDialog(namePatchDialog, {
      caption: 'Rename preset',
      props: { suggestion: name },
    });
    if (next) await perform(() => library.rename(id, next));
  };

  const remove = async ({ id, name }: ModulePreset) => {
    const sure = await openDialog(confirmDialog, {
      caption: 'Delete preset',
      props: { message: `Delete “${name}”? It cannot be brought back.`, action: 'Delete' },
    });
    if (sure) await perform(() => library.remove(id));
  };

  const row = (preset: ModulePreset) => {
    const { id, name, values: settings } = preset;

    return html`
      <div class="flex items-center gap-1" data-preset="${id}">
        <button
          type="button"
          class="tool min-w-0 flex-1 truncate"
          title="Recall ${name}"
          data-recall="${id}"
          disabled="${busy}"
          ${on('click', () => onRecall(settings))}
        >
          ${name}
        </button>
        <button
          type="button"
          class="tool px-1!"
          title="Rename ${name}"
          data-rename="${id}"
          disabled="${busy}"
          ${on('click', () => void rename(preset))}
        >
          ${Icon({ src: Pencil, size: 16 })}
        </button>
        <button
          type="button"
          class="tool px-1!"
          title="Delete ${name}"
          data-delete="${id}"
          disabled="${busy}"
          ${on('click', () => void remove(preset))}
        >
          ${Icon({ src: Trash2, size: 16 })}
        </button>
      </div>
    `;
  };

  return html`
    <div class="grid gap-3" data-part="presets">
      <p class="text-muted text-xs">Your presets for ${spec.name}.</p>
      <div class="grid max-h-96 gap-2 overflow-y-auto">
        ${$each(entries)
          .$as(row)
          .$empty(() => html`<p class="text-muted text-xs">No presets yet.</p>`)}
      </div>
      <form class="flex flex-wrap items-end gap-2" ${on('submit', save)}>
        <label class="grid min-w-0 flex-1 gap-1 text-xs"
          >Preset name
          <input class="input" name="name" required data-part="preset-name" disabled="${busy}" />
        </label>
        <button type="submit" class="tool" data-part="save-preset" disabled="${busy}">
          Save current settings
        </button>
      </form>
      <p class="text-muted text-xs" data-part="preset-error">${error}</p>
    </div>
  `;
});
