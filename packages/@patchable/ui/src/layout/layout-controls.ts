import type { Control } from '@patchable/spec';
import { PANEL_HEIGHT, panelWidth } from './panel-size.js';

const KNOB = { top: 96, step: 84 };
const JACK = { bottom: PANEL_HEIGHT - 44, step: 56, width: 40 };

/** All the layout needs to know: which controls there are, and any set places. */
type Laid = {
  readonly controls: readonly Pick<Control, 'id' | 'kind' | 'x' | 'y'>[];
  readonly hp?: number | undefined;
};

const isJack = ({ kind }: Laid['controls'][number]) => kind === 'jack';

/**
 * Where each control sits on its panel. A spec may say so itself; whatever it
 * leaves open is placed automatically, so any spec can be drawn: knobs from the
 * top down, jacks in rows from the bottom up.
 */
export const layoutControls = ({ controls, hp }: Laid) => {
  const width = panelWidth(hp);

  const knobs = controls.filter((control) => !isJack(control));
  const jacks = controls.filter(isJack);

  const columns = Math.max(1, Math.min(jacks.length, Math.floor(width / JACK.width)));
  const rows = Math.ceil(jacks.length / columns);

  const placedKnobs = knobs.map((control, index) => ({
    control,
    x: width / 2,
    y: KNOB.top + index * KNOB.step,
  }));

  const placedJacks = jacks.map((control, index) => ({
    control,
    x: (width / columns) * ((index % columns) + 0.5),
    y: JACK.bottom - (rows - 1 - Math.floor(index / columns)) * JACK.step,
  }));

  return new Map(
    [...placedKnobs, ...placedJacks].map(({ control, x, y }) => [
      control.id,
      { x: control.x ?? x, y: control.y ?? y },
    ]),
  );
};
