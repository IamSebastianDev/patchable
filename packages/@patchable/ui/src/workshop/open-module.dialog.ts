import { derived, grain } from '@grainular/grains';
import { html } from '@grainular/nord';
import type { ModuleSpec } from '@patchable/spec';
import { Catalog } from '../catalog/catalog.component.js';
import { confirmDialog } from '../dialog/confirm.dialog.js';
import { createDialog } from '../dialog/create-dialog.js';
import { openDialog } from '../dialog/open-dialog.js';
import type { WorkshopProps } from './workshop-props.js';

type OpenModuleProps = Pick<WorkshopProps, 'library' | 'onDeleteModule' | 'usedBy'> & {
  readonly existing: readonly ModuleSpec[];
};

/** One to open. A saved module keeps its id, so that saving updates it. */
type Opened = {
  readonly spec: ModuleSpec;
  readonly id?: string;
};

/** Yours open as they are, and can be deleted; a built in one opens as a copy. */
export const openModuleDialog = createDialog<OpenModuleProps, Opened>((props, close) => {
  const { existing, library, onDeleteModule, usedBy } = props;

  const remove = async ({ id, spec }: Opened) => {
    if (id === undefined) return;

    const users = usedBy(id);
    const warning = users.length > 0 ? ` It is used by ${users.join(', ')}.` : '';
    const sure = await openDialog(confirmDialog, {
      caption: 'Delete module',
      props: {
        message: `Delete “${spec.name}” from your library?${warning}`,
        action: 'Delete',
      },
    });
    if (sure) await onDeleteModule(id);
  };

  return html`${Catalog<Opened>({
    builtin: grain(existing.map((spec) => ({ spec }))),
    custom: derived(library, (saved) => saved.map(({ id, spec }) => ({ id, spec }))),
    onPick: close,
    onRemove: (item) => void remove(item),
  })}`;
});
