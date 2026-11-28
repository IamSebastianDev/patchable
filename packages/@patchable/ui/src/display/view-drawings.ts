import type { Grain } from '@grainular/grains';
import type { ComponentFragment } from '@grainular/nord';
import type { DisplayStyle, View } from '@patchable/spec';
import { BarsDrawing } from './views/bars-view.component.js';
import { MenuDrawing } from './views/menu-view.component.js';
import { SegmentDrawing } from './views/segment-view.component.js';
import { TextDrawing } from './views/text-view.component.js';
import { TracesDrawing } from './views/traces-view.component.js';

type Kind = View['kind'];
type ViewOf<K extends Kind> = Extract<View, { kind: K }>;

type Drawings = {
  readonly [K in Kind]: (
    view: Grain<ViewOf<K>>,
    handlers: {
      readonly onChoose: (item: string, value: string) => void;
      readonly onOffer: (item: string, file: File) => void;
    },
  ) => ComponentFragment;
};

/** How each kind of view is drawn. A new kind needs one, as the type asks. */
const glass: Drawings = {
  text: TextDrawing,
  traces: TracesDrawing,
  bars: BarsDrawing,
  menu: MenuDrawing,
};

/**
 * What each style draws of its own. The rest looks as on glass, with the colours
 * of the style where it has any.
 */
export const viewDrawings: Readonly<Record<DisplayStyle, Partial<Drawings>>> & {
  readonly glass: Drawings;
} = {
  glass,
  // The same drawings, in ink: a matter of colour alone.
  lcd: {},
  segment: { text: SegmentDrawing },
};

/** The style a view ends up in: one that cannot show it gives way to glass. */
export const styleFor = (style: DisplayStyle, kind: Kind) =>
  style === 'segment' && !viewDrawings.segment[kind] ? 'glass' : style;
