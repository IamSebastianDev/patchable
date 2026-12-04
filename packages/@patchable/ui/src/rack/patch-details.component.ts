import { html, on } from '@grainular/nord';
import { Download } from 'lucide';
import { Icon } from '../shared/icon.component.js';
import type { SavedPatch } from './patch-files.js';
import { PatchPreview } from './patch-preview.component.js';

type Options = {
  readonly patch: SavedPatch;
  readonly onOpen: () => void;
  readonly onDownload: (address: string) => void;
};

/** Inspecting a patch neither starts audio nor replaces what is being played. */
export const PatchDetails = ({ patch, onOpen, onDownload }: Options) => html`
  <article class="patch-details" data-patch-details="${patch.id}">
    ${patch.rack ? PatchPreview({ rack: patch.rack, modules: patch.modules ?? [] }) : ''}
    <div class="grid gap-2">
      <h3 class="text-base font-bold">${patch.name}</h3>
      <p class="text-muted text-xs" hidden="${!patch.creator}">${patch.creator ?? ''}</p>
      <p class="text-sm" hidden="${!patch.description}">${patch.description ?? ''}</p>
      <p class="text-muted text-xs" hidden="${!patch.tags?.length}">
        ${patch.tags?.join(' · ') ?? ''}
      </p>
      <p class="text-muted text-xs" hidden="${!patch.updatedAt}">
        ${patch.updatedAt ? `Saved ${new Date(patch.updatedAt).toLocaleDateString()}` : ''}
      </p>
    </div>
    <button type="button" class="tool" data-open="${patch.name}" ${on('click', onOpen)}>
      Open patch
    </button>
    <section class="grid gap-2">
      <h4 class="text-muted text-xs font-bold tracking-wider uppercase">Modules</h4>
      <ul class="grid gap-2">
        ${(patch.modules ?? []).map(
          ({ name, count, spec, download }) => html`
            <li class="flex items-center gap-2 text-sm" data-missing="${!spec}">
              <span class="min-w-0 flex-1">${name}${count > 1 ? ` ×${count}` : ''}</span>
              <span class="text-muted text-xs" hidden="${!!spec}">Not in your library</span>
              ${
                !spec && download
                  ? html`
                      <button
                        type="button"
                        class="tool"
                        title="Add ${name} to library"
                        data-download-module="${name}"
                        ${on('click', () => onDownload(download))}
                      >
                        ${Icon({ src: Download, size: 16 })}
                      </button>
                    `
                  : ''
              }
            </li>
          `,
        )}
      </ul>
    </section>
  </article>
`;
