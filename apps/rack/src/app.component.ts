import { html } from '@grainular/nord';
import { $outlet, active } from '@grainular/router';
import { router } from './router.js';

const views = [
  ['/', 'Rack'],
  ['/workshop', 'Workshop'],
] as const;

/** The frame around every view: a way to switch between them. */
export const App = () => html`
  <div class="flex h-screen flex-col">
    <nav class="font-rack text-panel-ink flex gap-4 px-6 py-3 text-xs tracking-widest uppercase">
      ${views.map(([href, name]) => html`<a href="${href}" ${active('text-accent')}>${name}</a>`)}
    </nav>
    <div class="min-h-0 flex-1 overflow-auto">${$outlet({ for: router })}</div>
  </div>
`;
