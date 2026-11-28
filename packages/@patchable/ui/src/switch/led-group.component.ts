import { combined, derived, type Grain } from '@grainular/grains';
import { $each, html, on } from '@grainular/nord';
import { checkedWhen } from '../shared/checked-when.directive.js';
import '../led/led.component.css';
import './led-group.component.css';

type Props = {
  readonly throwAt: Grain<number>;
  readonly options: Grain<string[]>;
  readonly labels: Grain<string[] | undefined>;
  readonly select: (index: number) => void;
  readonly style: Grain<string>;
};

/** A switch with an LED and a name for each option: the lit one is chosen. */
export const LedGroup = ({ throwAt, options, labels, select, style }: Props) => {
  const chosen = derived(combined([throwAt, options]), ([at, all]) =>
    Math.round(at * Math.max(0, all.length - 1)),
  );
  const rows = derived(combined([options, labels]), ([all, names]) =>
    all.map((option, index) => ({ index, text: names?.[index] ?? option })),
  );

  const group = crypto.randomUUID();

  const row = ({ index, text }: { readonly index: number; readonly text: string }) => html`
    <label class="led-choice text-label" data-choice="${index}">
      <input
        class="sr-only"
        type="radio"
        name="${group}"
        ${checkedWhen(derived(chosen, (current) => current === index))}
        ${on('click', () => select(index))}
      />
      <span class="led-lamp" data-color="theme" data-tinted="true"></span>
      <span>${text}</span>
    </label>
  `;

  return html`
    <div class="led-group" data-part="led-switch" style="${style}">${$each(rows).$as(row)}</div>
  `;
};
