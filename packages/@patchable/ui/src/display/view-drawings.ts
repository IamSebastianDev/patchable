import type { Grain } from '@grainular/grains';
import type { ComponentFragment } from '@grainular/nord';
import type { View } from '@patchable/spec';
import { TextDrawing } from './views/text-view.component.js';
import { TracesDrawing } from './views/traces-view.component.js';

type Kind = View['kind'];
type ViewOf<K extends Kind> = Extract<View, { kind: K }>;

/** How each kind of view is drawn. A new kind needs one, as the type asks. */
export const viewDrawings: {
  readonly [K in Kind]: (view: Grain<ViewOf<K>>) => ComponentFragment;
} = {
  text: TextDrawing,
  traces: TracesDrawing,
};
