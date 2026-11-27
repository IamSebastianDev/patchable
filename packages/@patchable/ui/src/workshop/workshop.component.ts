import { html } from '@grainular/nord';
import type { Editor } from '@patchable/editor';
import { Inspector } from '../inspector/inspector.component.js';
import { Source } from './source.component.js';
import { Stage } from './stage.component.js';
import { Toolbar } from './toolbar.component.js';

/** The module workshop: arrange a panel, adjust it, and see it as data. */
export const Workshop = ({ editor }: { readonly editor: Editor }) => html`
  <main class="font-rack text-panel-ink grid gap-4 p-6">
    ${Toolbar({ editor })}
    <div class="flex flex-wrap items-start gap-4">
      ${Stage({ editor })}
      <aside class="bg-surface border-line w-64 rounded-lg border p-3">
        ${Inspector({ editor })}
      </aside>
      <aside class="bg-surface border-line w-lg max-w-full rounded-lg border p-3">
        ${Source({ editor })}
      </aside>
    </div>
  </main>
`;
