import { combined, derived, type Grain } from '@grainular/grains';
import { html } from '@grainular/nord';
import type { ScopeFrame } from '@patchable/nodes';
import type { Color } from '@patchable/spec';
import { controlSizes } from '../layout/control-sizes.js';
import { SCREEN, screenPath } from './screen-path.js';
import './screen.component.css';

type ScreenProps = {
  /** What was last seen, which is nothing without power. */
  readonly frame: Grain<ScopeFrame | undefined>;
  /** Where on the panel it sits, as `left` and `top`. */
  readonly style: Grain<string>;
  readonly size: Grain<number | undefined>;
  /** How tall, where not as tall as it is wide. */
  readonly height: Grain<number | undefined>;
  /** A colour of its own for the first channel, rather than the module's lamp colour. */
  readonly color: Grain<Color | undefined>;
};

const channel = (frame: Grain<ScopeFrame | undefined>, name: 'a' | 'b') =>
  derived(frame, (seen) => {
    const samples = seen?.[name];

    return samples ? screenPath({ samples, points: seen.points, filled: seen.filled }) : '';
  });

/** A small screen with a faint grid, which draws two traces centred on its place. */
export const Screen = ({ frame, style, size, height, color }: ScreenProps) => {
  const placed = derived(combined([style, size, height]), ([at, wide, tall]) => {
    const width = wide || controlSizes.screen;

    return `${at}; width: ${width}px; height: ${tall || width}px`;
  });

  return html`
    <div
      class="screen"
      data-part="screen"
      data-color="${derived(color, (chosen) => chosen || 'theme')}"
      style="${placed}"
    >
      <svg viewBox="0 0 ${SCREEN.width} ${SCREEN.height}" preserveAspectRatio="none">
        <path
          class="screen-grid"
          d="M0 50H256M64 0V100M128 0V100M192 0V100M0 25H256M0 75H256"
        ></path>
        <path class="screen-b" d="${channel(frame, 'b')}" data-trace="b"></path>
        <path class="screen-a" d="${channel(frame, 'a')}" data-trace="a"></path>
      </svg>
    </div>
  `;
};
