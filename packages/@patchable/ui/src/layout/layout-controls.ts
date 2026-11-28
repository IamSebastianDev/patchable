import { isPrinted, type Control, type ModuleHeight } from '@patchable/spec';
import { panelHeight, panelWidth } from './panel-size.js';

const KNOB = { top: 96, step: 84 };
const JACK = { margin: 44, step: 56, width: 40 };
/** On a 1U panel, knobs stand side by side above the one row of jacks. */
const SHORT = { knobs: 46, jacks: 26 };

/** All the layout needs to know: which controls there are, and any set places. */
type Laid = {
  readonly controls: readonly Pick<Control, 'id' | 'kind' | 'x' | 'y'>[];
  readonly hp?: number | undefined;
  readonly height?: ModuleHeight | undefined;
};

const isJack = ({ kind }: Laid['controls'][number]) => kind === 'jack';

/**
 * Where each control sits on its panel. A spec may say so itself; whatever it
 * leaves open is placed automatically, so any spec can be drawn: knobs from the
 * top down, jacks in rows from the bottom up.
 */
export const layoutControls = ({ controls, hp, height }: Laid) => {
  const width = panelWidth(hp);
  const tall = panelHeight(height);
  const short = height === '1u';

  // What is printed is put wherever it looks best, and pushes nothing along.
  const printed = controls.filter(isPrinted);
  const knobs = controls.filter((control) => !isJack(control) && !isPrinted(control));
  const jacks = controls.filter(isJack);

  const columns = Math.max(1, Math.min(jacks.length, Math.floor(width / JACK.width)));
  const rows = Math.ceil(jacks.length / columns);

  const placedKnobs = knobs.map((control, index) => ({
    control,
    x: short ? (width / knobs.length) * (index + 0.5) : width / 2,
    y: short ? SHORT.knobs : KNOB.top + index * KNOB.step,
  }));

  const placedJacks = jacks.map((control, index) => ({
    control,
    x: (width / columns) * ((index % columns) + 0.5),
    y:
      tall -
      (short ? SHORT.jacks : JACK.margin) -
      (rows - 1 - Math.floor(index / columns)) * JACK.step,
  }));

  // Until it is moved, what is printed sits in the middle.
  const placedPrints = printed.map((control) => ({
    control,
    x: width / 2,
    y: tall / 2,
  }));

  return new Map(
    [...placedKnobs, ...placedJacks, ...placedPrints].map(({ control, x, y }) => [
      control.id,
      { x: control.x ?? x, y: control.y ?? y },
    ]),
  );
};
