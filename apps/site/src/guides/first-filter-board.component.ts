import { html } from '@grainular/nord';
import { readModule } from '@patchable/editor';
import { BoardPreview } from '@patchable/ui';
import { guideModules } from './guide-modules';

/** The back of the filter the first module guide builds, once it is wired. */
export default () => {
  const { spec } = readModule(guideModules[0]!.text);

  return html`
    <div class="site-panel-well site-guide-module">${BoardPreview({ spec: spec! })}</div>
  `;
};
