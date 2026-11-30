import { grain } from '@grainular/grains';
import { createDirective, html, on } from '@grainular/nord';
import './shortcut-legend.css';
import '../workshop/workshop.component.css';

/** What to do, and what it does. */
export type Shortcut = readonly [keys: string, does: string];

/**
 * Whether the legends are open, in rack and workshop alike. The app may set it from
 * what it remembers, and follow it to remember it.
 */
export const legendOpen = grain(true);

/** `?` opens and closes it, except where it is being typed. */
const asked = createDirective(() => {
  const lifetime = new AbortController();
  window.addEventListener(
    'keydown',
    ({ key, target }) => {
      if (key !== '?' || (target instanceof Element && target.closest('input, textarea'))) return;

      legendOpen.update((open) => !open);
    },
    { signal: lifetime.signal },
  );

  return () => lifetime.abort();
});

const toggled = ({ currentTarget }: Event) => {
  if (currentTarget instanceof HTMLDetailsElement) legendOpen.set(currentTarget.open);
};

/** The ways of working the canvas that nothing else shows, in its bottom corner. */
export const ShortcutLegend = ({ shortcuts }: { readonly shortcuts: readonly Shortcut[] }) => html`
  <details class="legend" data-chrome open="${legendOpen}" ${on('toggle', toggled)} ${asked}>
    <summary class="tool" title="Shortcuts (?)" data-part="legend-toggle">?</summary>
    <dl class="m-0" data-part="legend">
      ${shortcuts.map(
        ([keys, does]) => html`
          <dt class="text-panel-ink">${keys}</dt>
          <dd class="text-muted m-0">${does}</dd>
        `,
      )}
    </dl>
  </details>
`;
