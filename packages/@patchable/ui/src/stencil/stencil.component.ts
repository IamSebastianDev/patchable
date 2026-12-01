import { combined, derived } from '@grainular/grains';
import { $each, html } from '@grainular/nord';
import { controlSizes } from '../layout/control-sizes.js';
import type { BackLight, Stencil as StencilProps } from './stencil.js';
import './stencil.css';

/** How many times wider than its LED a pool of light is. */
const SPREAD = 6;

const light = ({ at, size, color, negative, glow }: BackLight) => html`
  <span
    class="stencil-light"
    data-part="back-light"
    data-light="${derived(color, (chosen) => chosen || undefined)}"
    data-tinted="${derived(color, (chosen) => Boolean(chosen))}"
    style="${derived(
      combined([at, size, glow]),
      ([{ x, y }, across, lit]) =>
        `left: ${x}px; top: ${y}px; --spread: ${(across || controlSizes.led) * SPREAD}px; --glow: ${Math.max(0, lit)}; --below: ${Math.max(0, -lit)}`,
    )}"
  >
    <span class="stencil-above"></span>
    <span
      class="stencil-below"
      data-light="${derived(negative, (chosen) => chosen || 'signal')}"
    ></span>
  </span>
`;

/**
 * Printing lit from behind: a thin pale material in its shape, and the light of
 * its LEDs where they are. Drawn right after the printing, which it takes the
 * place of while it has any.
 */
export const Stencil = ({ mask, lights }: StencilProps) => html`
  <div
    class="stencil"
    data-part="stencil"
    data-hidden="${derived(lights, (all) => all.length === 0)}"
    style="${derived(mask, (image) => `mask-image: ${image}`)}"
  >
    ${$each(lights).$as(light)}
  </div>
`;
