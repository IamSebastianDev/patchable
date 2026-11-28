import type { ControlModel } from '@patchable/editor';
import {
  CircleDot,
  CircleGauge,
  Gauge,
  Image,
  Lightbulb,
  Monitor,
  Plug,
  Shapes,
  Spline,
  SlidersVertical,
  Square,
  ToggleLeft,
  Type,
  type IconNode,
} from 'lucide';

/** What each kind of control looks like in the list. */
export const layerIcons: Readonly<Record<ControlModel['kind'], IconNode>> = {
  knob: CircleGauge,
  slider: SlidersVertical,
  jack: CircleDot,
  led: Lightbulb,
  switch: ToggleLeft,
  meter: Gauge,
  button: Square,
  display: Monitor,
  label: Type,
  decal: Shapes,
  image: Image,
  line: Spline,
  socket: Plug,
};
