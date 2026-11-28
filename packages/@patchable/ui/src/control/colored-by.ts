import { derived, type Grain } from '@grainular/grains';
import { html, type ComponentFragment } from '@grainular/nord';
import type { Color } from '@patchable/spec';

type Options = {
  /** What it shines in. */
  readonly color: Grain<Color | undefined>;
  /** What its cap is moulded in, for what has one. */
  readonly cap: Grain<Color | undefined>;
  readonly view: ComponentFragment;
};

const named = (color: Grain<Color | undefined>) => derived(color, (picked) => picked || '');

/** Gives a drawn control the colours picked for it, without taking up any room. */
export const coloredBy = ({ color, cap, view }: Options) =>
  html`<div class="contents" data-light="${named(color)}" data-cap="${named(cap)}">${view}</div>`;
