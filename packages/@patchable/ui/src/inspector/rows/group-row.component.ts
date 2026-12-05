import { html, on } from '@grainular/nord';
import type { Editor, GroupModel } from '@patchable/editor';
import { Row } from './row.component.js';

type GroupRowProps = {
  readonly editor: Editor;
  readonly group: GroupModel;
};

/**
 * The name of the group that is chosen. It goes through the editor, which keeps
 * names apart, and the field then shows what came of it.
 */
export const GroupRow = ({ editor, group }: GroupRowProps) => {
  const rename = ({ currentTarget }: Event) => {
    if (!(currentTarget instanceof HTMLInputElement)) return;

    editor.renameGroup(group, currentTarget.value);
    currentTarget.value = group.name();
  };

  return Row({
    name: 'name',
    input: html`<input
      class="input"
      data-field="group"
      spellcheck="false"
      value="${group.name()}"
      ${on('change', rename)}
    />`,
  });
};
