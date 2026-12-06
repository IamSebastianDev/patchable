import { combined, derived, grain } from '@grainular/grains';
import { $each, $if, html, on } from '@grainular/nord';
import { FolderOpen, Pencil, Star, Trash2 } from 'lucide';
import { confirmDialog } from '../dialog/confirm.dialog.js';
import { createDialog } from '../dialog/create-dialog.js';
import { openDialog } from '../dialog/open-dialog.js';
import { Icon } from '../shared/icon.component.js';
import { Tip } from '../shared/tip.component.js';
import { namePatchDialog } from './name-patch.dialog.js';
import { nextSort } from './next-sort.js';
import { PatchModules } from './patch-modules.component.js';
import { sourceOf, type PatchSource } from './patch-source.js';
import { sortPatches, type PatchColumn, type PatchSort } from './sort-patches.js';
import type { PatchFiles, SavedPatch } from './patch-files.js';
import '../workshop/workshop.component.css';
import './patch-browser.css';

type OpenPatchProps = Pick<
  PatchFiles,
  'patches' | 'current' | 'onRename' | 'onDelete' | 'onFavorite' | 'onBrowse' | 'onDownloadModule'
>;
type Choice = { readonly id: string | undefined };

const SOURCES = [
  ['mine', 'My patches'],
  ['samples', 'Samples'],
  ['community', 'Community'],
] as const;

const COLUMNS = [
  ['name', 'Name'],
  ['modules', 'Modules'],
] as const;

/** What an empty list says, per source: where its patches come from. */
const EMPTY: Record<PatchSource, string> = {
  mine: 'Nothing saved yet. Save the rack to keep it here.',
  samples: 'No samples.',
  community: 'No community patches published yet.',
};

/** Opens where the patch in the rack lives, else with the user's own, else with the samples. */
const startingSource = (all: readonly SavedPatch[], id: string | undefined) => {
  const home = all.find((patch) => patch.id === id);
  if (home) return sourceOf(home);

  return all.some((patch) => sourceOf(patch) === 'mine') ? 'mine' : 'samples';
};

/** What a header says about its column, for the stylesheet to draw an arrow from. */
const sortState = (sort: PatchSort, column: PatchColumn) => {
  if (sort?.column !== column) return 'none';

  return sort.direction === 1 ? 'ascending' : 'descending';
};

/** The library is inspected first; only Open asks to replace the current rack. */
export const openPatchDialog = createDialog<OpenPatchProps, Choice>(
  (props, close) => {
    const { patches, current, onRename, onDelete, onFavorite, onBrowse, onDownloadModule } = props;
    const picked = grain(current());
    const search = grain('');
    const favorites = grain(false);
    const status = grain('');
    const catalogStatus = grain('');
    const source = grain<PatchSource>(startingSource(patches(), current()));
    const message = derived(
      combined([status, catalogStatus, source]),
      ([action, catalog, tab]) => action || (tab === 'community' ? catalog : ''),
    );
    const busy = grain(false);
    const loading = grain(!!onBrowse);
    const order = grain<PatchSort>(undefined);
    const selected = derived(combined([patches, picked]), ([all, id]) =>
      all.find((patch) => patch.id === id),
    );
    // What the search and the favorites filter let through, across all sources.
    const matching = derived(combined([patches, search, favorites]), ([all, query, starred]) => {
      const words = query.toLowerCase().trim().split(/\s+/);
      return all.filter((patch) => {
        const text = [
          patch.name,
          patch.creator,
          patch.description,
          ...(patch.tags ?? []),
          ...(patch.modules ?? []).map(({ name }) => name),
        ]
          .join(' ')
          .toLowerCase();
        return (!starred || patch.favorite) && words.every((word) => text.includes(word));
      });
    });
    // Tabs say how many matches wait behind them, so a search is never lost on another tab.
    const counts = derived(matching, (all) =>
      Object.fromEntries(
        SOURCES.map(([tab]) => [tab, all.filter((patch) => sourceOf(patch) === tab).length]),
      ),
    );
    const visible = derived(combined([matching, source, order]), ([all, tab, sort]) =>
      sortPatches(
        all.filter((patch) => sourceOf(patch) === tab),
        sort,
      ),
    );

    const attempt = async (run: () => Promise<void>) => {
      if (busy()) return;
      busy.set(true);
      status.set('');
      try {
        await run();
      } catch (error) {
        status.set(error instanceof Error ? error.message : 'That action could not be completed.');
      } finally {
        busy.set(false);
      }
    };
    if (onBrowse)
      void onBrowse()
        .catch((error: unknown) =>
          catalogStatus.set(
            error instanceof Error ? error.message : 'The community catalog could not be loaded.',
          ),
        )
        .finally(() => loading.set(false));

    const searched = ({ target }: Event) => {
      if (target instanceof HTMLInputElement) search.set(target.value);
    };

    const switchSource = (next: PatchSource) => {
      if (source() === next) return;
      source.set(next);
      picked.set(undefined);
      status.set('');
    };

    const open = (id: string | undefined) => close({ id });
    // Enter in the search opens the first match: type a few letters, press Enter.
    const searchKey = ({ key }: KeyboardEvent) => {
      const [first] = visible();
      if (key === 'Enter' && first) open(first.id);
    };
    const rename = async ({ id, name }: SavedPatch) => {
      const next = await openDialog(namePatchDialog, {
        caption: 'Rename patch',
        props: { suggestion: name },
      });
      if (next) await attempt(() => onRename(id, next));
    };
    const remove = async ({ id, name }: SavedPatch) => {
      const sure = await openDialog(confirmDialog, {
        caption: 'Delete patch',
        props: { message: `Delete “${name}”? It cannot be brought back.`, action: 'Delete' },
      });
      if (sure) await attempt(() => onDelete(id));
    };
    const option = (patch: SavedPatch) => html`
      <tr
        class="patch-browser-item"
        data-selected="${derived(picked, (id) => id === patch.id)}"
        data-current="${derived(current, (id) => id === patch.id)}"
      >
        <td class="patch-browser-name" ${on('dblclick', () => open(patch.id))}>
          <button
            type="button"
            class="patch-browser-choice"
            data-pick-patch="${patch.name}"
            ${on('click', () => picked.set(patch.id))}
          >
            ${patch.name}<span class="patch-browser-current">in rack</span>
          </button>
        </td>
        <td class="patch-browser-count" ${on('dblclick', () => open(patch.id))}>
          ${patch.rack?.modules.length ?? 0}
        </td>
        <td>
          <div class="patch-browser-actions">
            <button
              type="button"
              class="tool"
              data-favorite="${patch.name}"
              data-shown="${!!patch.favorite}"
              disabled="${derived(busy, (working) => !onFavorite || working)}"
              ${on('click', () => void attempt(() => onFavorite!(patch.id)))}
            >
              ${Icon({ src: Star, size: 16 })}
              ${Tip({
                name: patch.favorite ? 'Unfavorite' : 'Favorite',
                description: patch.favorite
                  ? 'Stop keeping it at the top of the list.'
                  : 'Keep it at the top of the list.',
              })}
            </button>
            ${$if(() => !patch.fixed && !patch.community).$then(
              () => html`
                <button
                  type="button"
                  class="tool"
                  data-rename="${patch.name}"
                  ${on('click', () => void rename(patch))}
                >
                  ${Icon({ src: Pencil, size: 16 })}
                  ${Tip({ name: 'Rename', description: 'Give this patch another name.' })}
                </button>
                <button
                  type="button"
                  class="tool"
                  data-delete="${patch.name}"
                  ${on('click', () => void remove(patch))}
                >
                  ${Icon({ src: Trash2, size: 16 })}
                  ${Tip({ name: 'Delete', description: 'Remove this patch for good.' })}
                </button>
              `,
            )}
            <button
              type="button"
              class="tool"
              data-open="${patch.name}"
              ${on('click', () => open(patch.id))}
            >
              ${Icon({ src: FolderOpen, size: 16 })}
              ${Tip({ name: 'Open', description: 'Put this patch in the rack.' })}
            </button>
          </div>
        </td>
      </tr>
    `;
    const list = () => html`
      <section class="patch-browser-list" data-patch-list="${source}">
        <div class="patch-browser-table-scroll">
          <table class="patch-browser-table">
            <colgroup>
              <col />
              <col class="patch-browser-module-column" />
              <col class="patch-browser-action-column" />
            </colgroup>
            <thead>
              <tr>
                ${COLUMNS.map(
                  ([column, label]) => html`
                    <th scope="col">
                      <button
                        type="button"
                        data-sort-column="${column}"
                        data-sort="${derived(order, (sort) => sortState(sort, column))}"
                        ${on('click', () => order.update((sort) => nextSort(sort, column)))}
                      >
                        ${label}
                      </button>
                    </th>
                  `,
                )}
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              ${$each(visible)
                .$as(option)
                .$empty(
                  () =>
                    html`<tr>
                      <td colspan="3" class="text-muted py-3 text-xs">
                        ${derived(combined([search, favorites, source]), ([query, starred, tab]) => (query || starred ? 'No matching patches here.' : EMPTY[tab]))}
                      </td>
                    </tr>`,
                )}
            </tbody>
          </table>
        </div>
      </section>
    `;

    return html`
      <div class="patch-browser">
        <div class="flex flex-wrap items-center gap-2">
          <input
            type="search"
            class="input min-w-0 flex-1 basis-60"
            placeholder="Search patches or modules…"
            title="Search patches"
            data-part="patch-search"
            ${on('input', searched)}
            ${on('keydown', searchKey)}
          />
          <button
            type="button"
            class="tool flex! items-center gap-2"
            data-part="patch-favorites"
            data-shown="${favorites}"
            ${on('click', () => favorites.update((shown) => !shown))}
          >
            ${Icon({ src: Star, size: 16 })} Favorites
          </button>
          <button type="button" class="tool" data-open="" ${on('click', () => open(undefined))}>
            Empty rack
          </button>
        </div>
        <div class="patch-browser-status">
          <p
            class="text-muted text-xs"
            hidden="${derived(combined([loading, source]), ([working, tab]) => !working || tab !== 'community')}"
          >
            Loading community patches…
          </p>
          <p
            class="text-danger text-xs"
            data-part="patch-browser-error"
            hidden="${derived(message, (text) => !text)}"
          >
            ${message}
          </p>
        </div>
        <div class="patch-browser-content">
          <div class="patch-browser-lists">
            <div class="patch-browser-tabs">
              ${SOURCES.map(
                ([tab, label]) => html`
                  <button
                    type="button"
                    data-patch-tab="${tab}"
                    data-active="${derived(source, (shown) => shown === tab)}"
                    ${on('click', () => switchSource(tab))}
                  >
                    ${label}
                    <span class="patch-browser-tab-count"
                      >${derived(counts, (all) => all[tab])}</span
                    >
                  </button>
                `,
              )}
            </div>
            ${list()}
          </div>
          <aside class="patch-browser-details" data-part="patch-sidecar">
            ${$each(derived(selected, (patch) => (patch ? [patch] : [])))
              .$as(
                (patch) => html`
                  <div class="grid gap-4">
                    <header class="grid gap-1">
                      <h3 class="text-panel-ink text-sm">${patch.name}</h3>
                      ${$if(() => !!patch.creator).$then(
                        () => html`<p class="text-muted text-xs">by ${patch.creator}</p>`,
                      )}
                      ${$if(() => !!patch.description).$then(
                        () => html`<p class="text-xs">${patch.description}</p>`,
                      )}
                    </header>
                    ${PatchModules({
                      modules: patch.modules ?? [],
                      onDownload: (address) => {
                        if (onDownloadModule) void attempt(() => onDownloadModule(address));
                      },
                    })}
                  </div>
                `,
              )
              .$empty(
                () => html`<p class="text-muted text-sm">Select a patch to see its modules.</p>`,
              )}
          </aside>
        </div>
      </div>
    `;
  },
  { size: 'wide' },
);
