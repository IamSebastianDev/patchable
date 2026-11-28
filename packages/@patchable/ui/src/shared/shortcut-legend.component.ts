import { derived, grain } from '@grainular/grains';
import { createDirective, html, on } from '@grainular/nord';

/** What to do, and what it does. */
export type Shortcut = readonly [keys: string, does: string];

/** Shown until put away, and then so everywhere, for as long as the app lives. */
const open = grain(true);
const toggle = () => open.update((shown) => !shown);

/** `?` shows and hides it, except where it is being typed. */
const asked = createDirective(() => {
  const lifetime = new AbortController();
  window.addEventListener(
    'keydown',
    ({ key, target }) => {
      if (key !== '?' || (target instanceof Element && target.closest('input, textarea'))) return;

      toggle();
    },
    { signal: lifetime.signal },
  );

  return () => lifetime.abort();
});

/** The ways of working the canvas that nothing else shows, in its bottom corner. */
export const ShortcutLegend = ({ shortcuts }: { readonly shortcuts: readonly Shortcut[] }) => html`
  <div class="pointer-events-none absolute bottom-3 left-3 grid justify-items-start gap-2" ${asked}>
    <dl
      class="bg-surface/85 border-line text-label m-0 grid grid-cols-[auto_auto] gap-x-3 gap-y-1 rounded-md border px-3 py-2"
      data-part="legend"
      hidden="${derived(open, (shown) => !shown)}"
    >
      ${shortcuts.map(
        ([keys, does]) => html`
          <dt class="text-panel-ink">${keys}</dt>
          <dd class="text-muted m-0">${does}</dd>
        `,
      )}
    </dl>
    <button
      type="button"
      class="tool pointer-events-auto"
      title="Shortcuts (?)"
      data-part="legend-toggle"
      ${on('click', toggle)}
    >
      ?
    </button>
  </div>
`;
