import { derived, type Grain } from '@grainular/grains';
import { html } from '@grainular/nord';
import type { TextView } from '@patchable/spec';

/** One line of lit letters. */
export const TextDrawing = (view: Grain<TextView>) => html`
  <output class="text-label w-full truncate px-1 text-center font-bold tracking-widest uppercase">
    ${derived(view, ({ text }) => text)}
  </output>
`;
