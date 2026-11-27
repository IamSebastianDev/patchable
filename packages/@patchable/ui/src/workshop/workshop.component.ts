import { html } from '@grainular/nord';
import type { Editor } from '@patchable/editor';
import { Sidebar } from '../sidebar/sidebar.component.js';
import { Stage } from './stage.component.js';

/**
 * The module workshop: a canvas taking all the room there is, and the sidebar
 * beside it. On a narrow screen the sidebar moves below.
 */
export const Workshop = ({ editor }: { readonly editor: Editor }) => html`
  <main class="font-rack text-panel-ink flex h-full min-h-0 flex-col lg:flex-row">
    ${Stage({ editor })} ${Sidebar({ editor })}
  </main>
`;
