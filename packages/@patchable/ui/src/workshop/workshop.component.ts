import { grain } from '@grainular/grains';
import { html } from '@grainular/nord';
import { sectionPicking } from '../sidebar/section-picking.js';
import { Sidebar } from '../sidebar/sidebar.component.js';
import { keepPage } from './keep-page.directive.js';
import { opensProperties } from './opens-properties.directive.js';
import { shortcuts } from './shortcuts.directive.js';
import { Stage } from './stage.component.js';
import type { WorkshopProps } from './workshop-props.js';

/**
 * The module workshop: a canvas taking all the room there is, and the sidebar
 * beside it. On a narrow screen the sidebar moves below.
 */
export const Workshop = (props: WorkshopProps) => {
  // Which section the sidebar shows, which the stage has a say in too.
  const shown = grain('properties');
  const { show } = sectionPicking(shown);

  return html`
    <main
      class="font-rack text-panel-ink flex h-full min-h-0 flex-col lg:flex-row"
      ${shortcuts(props)}
      ${keepPage}
      ${opensProperties(() => show('properties'))}
    >
      ${Stage({ editor: props.editor, bench: props.bench })} ${Sidebar({ ...props, shown })}
    </main>
  `;
};
