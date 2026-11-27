import type { Editor } from '@patchable/editor';
import type { ModelLayout } from '../layout/layout-model.js';
import type { Point } from '../layout/point.js';
import { moveTo } from './move-to.js';

type Options = {
  readonly editor: Editor;
  readonly layout: ModelLayout;
  readonly by: Point;
};

/** Moves the selected control or node by a few pixels. */
export const nudge = ({ editor: { selection }, layout, by }: Options) => {
  const current = selection();
  if (!current) return;

  const { x, y } = 'ports' in current ? layout.nodeAt(current)() : layout.controlAt(current)();
  moveTo(current, { x: x + by.x, y: y + by.y });
};
