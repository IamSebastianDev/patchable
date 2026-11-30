import { combined, derived, grain, type Grain } from '@grainular/grains';
import { createDirective, html } from '@grainular/nord';
import { onPress } from '../shared/on-press.js';
import { controlSizes } from '../layout/control-sizes.js';
import { sizedStyle } from '../shared/sized-style.js';
import '../knob/knob.component.css';
import '../knob/knob-styles.css';
import type { KnobStyle } from '@patchable/spec';
import { OptionPopover } from './option-popover.component.js';

type Props = {
  readonly name: Grain<string>;
  readonly throwAt: Grain<number>;
  readonly options: Grain<string[]>;
  readonly labels: Grain<string[] | undefined>;
  readonly select: (index: number) => void;
  readonly style: Grain<string>;
  /** The shape of the dial. */
  readonly look?: Grain<KnobStyle | undefined> | undefined;
  /** How far across the dial is. */
  readonly size?: Grain<number | undefined> | undefined;
};

const plain = grain<KnobStyle | undefined>(undefined);
const unsized = grain<number | undefined>(undefined);

/** A switch with a detent for each option, turned by dragging or arrow keys. */
export const Rotary = (props: Props) => {
  const { name, throwAt, options, labels, select, style, look = plain, size = unsized } = props;
  const placed = sizedStyle({ style, size, property: '--knob', fallback: controlSizes.knob });

  const index = () => Math.round(throwAt() * Math.max(0, options().length - 1));
  const choose = (position: number) =>
    select(Math.round(Math.max(0, Math.min(1, position)) * (options().length - 1)));
  const turn = createDirective<HTMLElement>((dial) =>
    onPress(dial, {
      press: (event) => {
        event.preventDefault();
        dial.focus({ preventScroll: true });
        const start = event.clientY;
        const position = throwAt();
        return {
          move: (next) => choose(position + (start - next.clientY) / 180),
          end: () => undefined,
        };
      },
      keydown: (event) => {
        const direction: Record<string, number> = {
          ArrowUp: 1,
          ArrowRight: 1,
          ArrowDown: -1,
          ArrowLeft: -1,
        };
        const step = direction[event.key];
        if (step === undefined) return;
        event.preventDefault();
        select(Math.max(0, Math.min(options().length - 1, index() + step)));
      },
    }),
  );
  const rotation = derived(throwAt, (at) => `--turn: ${at * 270 - 135}deg; --at: ${at}`);
  // Where it is thrown to, or the options changing under it, moves the choice.
  const standing = derived(combined([throwAt, options]), index);

  return html`
    <div
      class="knob absolute grid justify-items-center gap-0.5"
      data-style="${derived(look, (chosen) => chosen || 'standard')}"
      style="${placed}"
    >
      <button
        type="button"
        class="knob-dial border-knob-edge focus-visible:outline-accent relative cursor-ns-resize touch-none rounded-full border-2 p-0 focus-visible:outline-2 focus-visible:outline-offset-2"
        data-part="rotary-switch"
        style="${rotation}"
        ${turn}
      >
        <span class="sr-only">${name}</span>
        <span class="knob-body" style="${rotation}"></span>
        <span class="knob-pointer" style="${rotation}"></span>
      </button>
      ${OptionPopover({ name, options, labels, chosen: standing, select, part: 'rotary-value' })}
    </div>
  `;
};
