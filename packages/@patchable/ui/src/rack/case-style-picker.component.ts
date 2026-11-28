import { derived, type Grain } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import { caseStyles, type CaseStyle } from '@patchable/spec';
import { checkedWhen } from '../shared/checked-when.directive.js';
import '../workshop/workshop.component.css';

type CaseStylePickerProps = {
  readonly value: Grain<CaseStyle>;
  readonly onPick: (style: CaseStyle) => void;
};

/** What the case is made of. */
export const CaseStylePicker = ({ value, onPick }: CaseStylePickerProps) => {
  const group = crypto.randomUUID();

  return html`
    <div class="flex gap-1.5">
      ${caseStyles.map(
        (style) => html`
          <label
            class="tool choice relative flex flex-auto items-center justify-center px-1! capitalize"
          >
            <input
              class="sr-only"
              type="radio"
              name="${group}"
              data-case-pick="${style}"
              ${checkedWhen(derived(value, (current) => current === style))}
              ${on('click', () => onPick(style))}
            />
            ${style}
          </label>
        `,
      )}
    </div>
  `;
};
