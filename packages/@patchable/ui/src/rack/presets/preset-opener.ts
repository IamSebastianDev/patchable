import { openDialog } from '../../dialog/open-dialog.js';
import type { EditedRack } from '../edited-rack.js';
import type { ModulePresets } from './module-presets.js';
import { presetsDialog } from './presets.dialog.js';

type Options = {
  readonly rack: Pick<EditedRack, 'modules' | 'recallPreset'>;
  readonly presets: ModulePresets | undefined;
};

/** Binds the personal library once for both the module menu and the sidebar. */
export const presetOpener = ({ rack, presets }: Options) => {
  if (!presets) return undefined;

  return (id: string) => {
    const module = rack.modules().find((other) => other.id === id);
    if (!module) return;

    void openDialog(presetsDialog, {
      caption: `${module.spec.name} presets`,
      props: { module, library: presets, onRecall: (values) => rack.recallPreset(id, values) },
    });
  };
};
