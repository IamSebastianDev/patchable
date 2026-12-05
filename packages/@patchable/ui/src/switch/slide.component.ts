import { combined, derived, type Grain } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import './slide.component.css';

type SlideProps = {
  readonly name: Grain<string>;
  readonly throwAt: Grain<number>;
  readonly onPress: () => void;
  readonly style: Grain<string>;
};

/** A ribbed cap sliding vertically inside a recessed miniature switch. */
export const Slide = ({ name, throwAt, onPress, style }: SlideProps) => html`
  <button
    type="button"
    class="slide"
    data-part="slide"
    style="${derived(combined([style, throwAt]), ([placed, at]) => `${placed}; --throw: ${at}`)}"
    ${on('click', onPress)}
  >
    <span class="sr-only">${name}</span>
    <span class="slide-key"></span>
  </button>
`;
