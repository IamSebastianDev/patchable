import { html } from '@grainular/nord';
import { readModule } from '@patchable/editor';
import { ModulePreview } from '@patchable/ui';
import { guideModules } from './guide-modules';

/** The filter the first module guide builds, drawn from the file it ends with. */
export default () => {
  const { spec } = readModule(guideModules[0]!.text);

  return html`
    <div class="site-panel-well site-guide-module">
      ${ModulePreview({ spec: spec!, most: 1, within: 240 })}
    </div>
  `;
};
