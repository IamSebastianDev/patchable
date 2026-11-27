import { html } from '@grainular/nord';
import type { Editor } from '@patchable/editor';
import { Inspector } from '../inspector/inspector.component.js';
import { Source } from './source.component.js';
import { Stage } from './stage.component.js';
import { Toolbar } from './toolbar.component.js';

/**
 * The module workshop: a canvas taking all the room there is, and the controls
 * beside it. On a narrow screen the controls move below.
 */
export const Workshop = ({ editor }: { readonly editor: Editor }) => html`
  <main class="font-rack text-panel-ink flex h-full min-h-0 flex-col lg:flex-row">
    ${Stage({ editor })}
    <aside
      class="bg-surface border-line flex w-full flex-col gap-4 border-t p-3 lg:w-88 lg:overflow-y-auto lg:border-t-0 lg:border-l"
      data-part="aside"
    >
      ${Toolbar({ editor })} ${Inspector({ editor })} ${Source({ editor })}
    </aside>
  </main>
`;
