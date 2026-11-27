import { html } from '@grainular/nord';
import { $outlet, active } from '@grainular/router';
import { router } from './router.js';

const views = [
  ['/', 'Rack'],
  ['/workshop', 'Workshop'],
] as const;

/** The frame around every view: a way to switch between them. */
export const App = () => html`
  <nav class="font-rack text-panel-ink flex gap-4 px-6 pt-4 text-xs tracking-widest uppercase">
    ${views.map(([href, name]) => html`<a href="${href}" ${active('text-accent')}>${name}</a>`)}
  </nav>
  ${$outlet({ for: router })}
`;
