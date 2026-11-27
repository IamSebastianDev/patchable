import type { ControlModel } from '@patchable/editor';
import { controlViews, type ViewProps } from './control-views.js';

type Kind = ControlModel['kind'];

/** Draws any control, by looking up the view for its kind. */
export const controlView = <K extends Kind>(kind: K, props: ViewProps<K>) =>
  controlViews[kind](props);
