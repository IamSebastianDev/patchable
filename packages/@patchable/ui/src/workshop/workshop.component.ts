import { html } from '@grainular/nord';
import { Sidebar } from '../sidebar/sidebar.component.js';
import { keepPage } from './keep-page.directive.js';
import { shortcuts } from './shortcuts.directive.js';
import { Stage } from './stage.component.js';
import type { WorkshopProps } from './workshop-props.js';

/**
 * The module workshop: a canvas taking all the room there is, and the sidebar
 * beside it. On a narrow screen the sidebar moves below.
 */
export const Workshop = (props: WorkshopProps) => html`
  <main
    class="font-rack text-panel-ink flex h-full min-h-0 flex-col lg:flex-row"
    ${shortcuts(props)}
    ${keepPage}
  >
    ${Stage({ editor: props.editor, bench: props.bench })} ${Sidebar(props)}
  </main>
`;
