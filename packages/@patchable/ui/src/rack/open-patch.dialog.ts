import { combined, derived, grain } from '@grainular/grains';
import { $each, html, mounted, on } from '@grainular/nord';
import { FolderOpen, Pencil, Play, Square, Star, Trash2 } from 'lucide';
import { confirmDialog } from '../dialog/confirm.dialog.js';
import { createDialog } from '../dialog/create-dialog.js';
import { openDialog } from '../dialog/open-dialog.js';
import { Icon } from '../shared/icon.component.js';
import { namePatchDialog } from './name-patch.dialog.js';
import { PatchDetails } from './patch-details.component.js';
import type { PatchFiles, SavedPatch } from './patch-files.js';
import '../workshop/workshop.component.css';
import './patch-browser.css';

type OpenPatchProps = Pick<
  PatchFiles,
  | 'patches'
  | 'current'
  | 'onRename'
  | 'onDelete'
  | 'onFavorite'
  | 'onBrowse'
  | 'onDownloadModule'
  | 'listening'
  | 'onListen'
  | 'onStopListening'
>;
type Choice = { readonly id: string | undefined };

/** The library is inspected first; only Open asks to replace the current rack. */
export const openPatchDialog = createDialog<OpenPatchProps, Choice>(
  (props, close) => {
    const { patches, current, onRename, onDelete, onFavorite, onBrowse, onDownloadModule } = props;
    const { onListen, onStopListening } = props;
    const listening = props.listening ?? grain<string | undefined>(undefined);
    const picked = grain(current());
    const search = grain('');
    const favorites = grain(false);
    const status = grain('');
    const busy = grain(false);
    const loading = grain(!!onBrowse);
    const order = grain<'name' | 'modules'>('name');
    const selected = derived(combined([patches, picked]), ([all, id]) =>
      all.find((patch) => patch.id === id),
    );
    const filtered = derived(
      combined([patches, search, favorites, order]),
      ([all, query, starred, column]) => {
        const words = query.toLowerCase().trim().split(/\s+/);
        return all
          .filter((patch) => {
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
          })
          .toSorted(
            (a, b) =>
              Number(!!b.favorite) - Number(!!a.favorite) ||
              (column === 'modules'
                ? (b.rack?.modules.length ?? 0) - (a.rack?.modules.length ?? 0)
                : 0) ||
              a.name.localeCompare(b.name),
          );
      },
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
          status.set(
            error instanceof Error ? error.message : 'The community catalog could not be loaded.',
          ),
        )
        .finally(() => loading.set(false));

    const searched = ({ target }: Event) => {
      if (target instanceof HTMLInputElement) search.set(target.value);
    };

    const open = (id: string | undefined) => {
      onStopListening?.();
      close({ id });
    };
    const listen = async (id: string) => {
      picked.set(id);
      status.set('');
      try {
        await onListen?.(id);
      } catch (error) {
        status.set(error instanceof Error ? error.message : 'This patch could not be played.');
      }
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
      <tr class="patch-browser-item" data-selected="${derived(picked, (id) => id === patch.id)}">
        <td class="patch-browser-name">
          <button
            type="button"
            class="patch-browser-choice"
            data-pick-patch="${patch.name}"
            ${on('click', () => picked.set(patch.id))}
          >
            ${patch.name}
          </button>
        </td>
        <td class="patch-browser-count">${patch.rack?.modules.length ?? 0}</td>
        <td>
          <div class="patch-browser-actions">
            <button
              type="button"
              class="tool"
              title="${derived(listening, (id) => (id === patch.id ? 'Stop listening' : `Listen to ${patch.name}`))}"
              data-listen="${patch.name}"
              data-playing="${derived(listening, (id) => id === patch.id)}"
              disabled="${!onListen || !!patch.modules?.some(({ spec }) => !spec)}"
              ${on('click', () => void listen(patch.id))}
            >
              <span hidden="${derived(listening, (id) => id === patch.id)}"
                >${Icon({ src: Play, size: 16 })}</span
              >
              <span hidden="${derived(listening, (id) => id !== patch.id)}"
                >${Icon({ src: Square, size: 16 })}</span
              >
            </button>
            <button
              type="button"
              class="tool"
              title="Favorite ${patch.name}"
              data-favorite="${patch.name}"
              data-shown="${!!patch.favorite}"
              disabled="${derived(busy, (working) => !onFavorite || working)}"
              ${on('click', () => void attempt(() => onFavorite!(patch.id)))}
            >
              ${Icon({ src: Star, size: 16 })}
            </button>
            ${
              !patch.fixed && !patch.community
                ? html`
                    <button
                      type="button"
                      class="tool"
                      title="Rename ${patch.name}"
                      data-rename="${patch.name}"
                      ${on('click', () => void rename(patch))}
                    >
                      ${Icon({ src: Pencil, size: 16 })}
                    </button>
                    <button
                      type="button"
                      class="tool"
                      title="Delete ${patch.name}"
                      data-delete="${patch.name}"
                      ${on('click', () => {
                        if (listening() === patch.id) onStopListening?.();
                        void remove(patch);
                      })}
                    >
                      ${Icon({ src: Trash2, size: 16 })}
                    </button>
                  `
                : ''
            }
            <button
              type="button"
              class="tool"
              title="Open ${patch.name}"
              data-open="${patch.name}"
              ${on('click', () => open(patch.id))}
            >
              ${Icon({ src: FolderOpen, size: 16 })}
            </button>
          </div>
        </td>
      </tr>
    `;
    const list = (community: boolean) => html`
      <section
        class="grid content-start gap-2"
        data-patch-list="${community ? 'community' : 'local'}"
      >
        <h3 class="text-muted text-xs font-bold tracking-wider uppercase">
          ${community ? 'Community' : 'Local'}
        </h3>
        <div class="patch-browser-table-scroll">
          <table class="patch-browser-table">
            <colgroup>
              <col />
              <col class="patch-browser-module-column" />
              <col class="patch-browser-action-column" />
            </colgroup>
            <thead>
              <tr>
                <th scope="col">
                  <button type="button" ${on('click', () => order.set('name'))}>Name</button>
                </th>
                <th scope="col">
                  <button type="button" ${on('click', () => order.set('modules'))}>Modules</button>
                </th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              ${$each(
                derived(filtered, (all) => all.filter((patch) => !!patch.community === community)),
              )
                .$as(option)
                .$empty(
                  () =>
                    html`<tr>
                      <td colspan="3" class="text-muted py-3 text-xs">
                        ${derived(combined([search, favorites]), ([query, starred]) => (query || starred ? 'No matching patches.' : community ? 'No community patches published yet.' : 'No local patches yet.'))}
                      </td>
                    </tr>`,
                )}
            </tbody>
          </table>
        </div>
      </section>
    `;

    return html`
      <div class="patch-browser" ${mounted(() => () => onStopListening?.())}>
        <div class="flex flex-wrap items-center gap-2">
          <input
            type="search"
            class="input min-w-0 flex-1 basis-60"
            placeholder="Search patches or modules…"
            title="Search patches"
            data-part="patch-search"
            ${on('input', searched)}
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
        <p class="text-muted text-xs" hidden="${derived(loading, (working) => !working)}">
          Loading community patches…
        </p>
        <p
          class="text-danger text-xs"
          data-part="patch-browser-error"
          hidden="${derived(status, (text) => !text)}"
        >
          ${status}
        </p>
        <div class="patch-browser-content">
          <div class="patch-browser-lists">${list(false)}${list(true)}</div>
          <aside class="patch-browser-details" data-part="patch-sidecar">
            ${$each(derived(selected, (patch) => (patch ? [patch] : [])))
              .$as((patch) =>
                PatchDetails({
                  patch,
                  onOpen: () => open(patch.id),
                  onDownload: (address) => {
                    if (onDownloadModule) void attempt(() => onDownloadModule(address));
                  },
                }),
              )
              .$empty(
                () =>
                  html`<p class="text-muted text-sm">
                    Select a patch to see its details and modules.
                  </p>`,
              )}
          </aside>
        </div>
      </div>
    `;
  },
  { size: 'wide' },
);
