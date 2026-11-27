import { html, on } from '@grainular/nord';
import { createDialog } from '../dialog/create-dialog.js';
import '../workshop/workshop.component.css';

type NamePatchProps = {
  readonly suggestion: string;
};

/** Asks what to call a patch. Enter confirms. */
export const namePatchDialog = createDialog<NamePatchProps, string>(({ suggestion }, close) => {
  const submit = (event: SubmitEvent) => {
    event.preventDefault();
    const { target } = event;
    if (!(target instanceof HTMLFormElement)) return;

    const field = target.elements.namedItem('name');
    const name = field instanceof HTMLInputElement ? field.value.trim() : '';
    if (name) close(name);
  };

  return html`
    <form class="grid gap-3" ${on('submit', submit)}>
      <input class="input" name="name" value="${suggestion}" data-part="patch-name" />
      <button type="submit" class="tool" data-answer="save">Save</button>
    </form>
  `;
});
