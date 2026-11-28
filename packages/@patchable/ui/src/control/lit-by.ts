import { derived, type Grain } from '@grainular/grains';
import { html, type ComponentFragment } from '@grainular/nord';
import type { Color } from '@patchable/spec';

type Options = {
  readonly color: Grain<Color | undefined>;
  readonly view: ComponentFragment;
};

/** Gives a drawn control the light picked for it, without taking up any room. */
export const litBy = ({ color, view }: Options) =>
  html`<div class="contents" data-light="${derived(color, (picked) => picked || '')}">
    ${view}
  </div>`;
