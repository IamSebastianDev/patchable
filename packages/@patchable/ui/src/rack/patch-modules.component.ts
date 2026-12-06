import { $if, html, on } from '@grainular/nord';
import { Download } from 'lucide';
import { Icon } from '../shared/icon.component.js';
import { Tip } from '../shared/tip.component.js';
import type { PatchModule } from './patch-module.js';

type Options = {
  readonly modules: readonly PatchModule[];
  readonly onDownload: (address: string) => void;
};

/** Only the selected patch's modules and explicit library downloads. */
export const PatchModules = ({ modules, onDownload }: Options) => html`
  <section class="patch-modules" data-part="patch-modules">
    <h3 class="text-muted text-xs font-bold tracking-wider uppercase">Modules</h3>
    <ul class="grid gap-2">
      ${modules.map(
        ({ name, count, spec, download = '' }) => html`
          <li class="patch-module-row text-sm" data-missing="${!spec}">
            <div class="grid min-w-0 flex-1 gap-1">
              <span>${name}${count > 1 ? ` ×${count}` : ''}</span>
              <span class="text-muted text-xs" hidden="${!!spec}">Not in your library</span>
              <span class="text-muted text-xs" hidden="${!!spec || !!download}"
                >Download unavailable</span
              >
            </div>
            ${$if(() => !spec && !!download).$then(
              () => html`
                <button
                  type="button"
                  class="tool shrink-0 self-center"
                  data-download-module="${name}"
                  ${on('click', () => onDownload(download))}
                >
                  ${Icon({ src: Download, size: 16 })}
                  ${Tip({ name: 'Add to library', description: `Download ${name} so this patch can use it.` })}
                </button>
              `,
            )}
          </li>
        `,
      )}
    </ul>
  </section>
`;
