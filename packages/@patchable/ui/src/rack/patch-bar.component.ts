import { combined, derived } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import { openDialog } from '../dialog/open-dialog.js';
import { unsavedDialog } from '../workshop/unsaved.dialog.js';
import { namePatchDialog } from './name-patch.dialog.js';
import { openPatchDialog } from './open-patch.dialog.js';
import type { PatchFiles } from './patch-files.js';
import '../workshop/workshop.component.css';

/** The patch in the rack: its name, saving it, and opening another. */
export const PatchBar = (files: PatchFiles) => {
  const { patches, current, unsaved, onSave, onOpen, onIntro } = files;
  const named = () => patches().find(({ id }) => id === current());

  const saveAs = async () => {
    const name = await openDialog(namePatchDialog, {
      caption: 'Save patch',
      props: { suggestion: named()?.name ?? `Patch ${patches().length + 1}` },
    });
    if (name) await onSave({ name });
  };

  // Over the patch it is, or under a name that is asked for.
  const save = async () => {
    const patch = named();
    await (patch ? onSave(patch) : saveAs());
  };

  /** Whether the rack may be swapped for another. */
  const mayReplace = async () => {
    if (!unsaved()) return true;

    const answer = await openDialog(unsavedDialog, {
      caption: 'Unsaved changes',
      props: { what: 'rack', canSave: true },
    });
    if (answer !== 'save') return answer === 'leave';

    await save();
    return !unsaved();
  };

  const open = async () => {
    const chosen = await openDialog(openPatchDialog, { caption: 'Patches', props: { patches } });
    if (chosen && (await mayReplace())) onOpen(chosen.id);
  };

  const intro = async () => {
    if (await mayReplace()) onIntro();
  };

  const title = derived(combined([patches, current, unsaved]), ([all, id, changed]) => {
    const name = all.find((patch) => patch.id === id)?.name ?? 'Unnamed patch';
    return changed ? `${name} •` : name;
  });

  return html`
    <div class="flex flex-wrap items-center gap-2">
      <span class="text-panel-ink w-full text-xs" data-part="patch-title">${title}</span>
      <button type="button" class="tool" data-part="save-patch" ${on('click', () => void save())}>
        Save
      </button>
      <button
        type="button"
        class="tool"
        data-part="save-patch-as"
        ${on('click', () => void saveAs())}
      >
        Save as…
      </button>
      <button type="button" class="tool" data-part="open-patch" ${on('click', () => void open())}>
        Open…
      </button>
      <button type="button" class="tool" data-part="intro-patch" ${on('click', () => void intro())}>
        Intro patch
      </button>
    </div>
  `;
};
