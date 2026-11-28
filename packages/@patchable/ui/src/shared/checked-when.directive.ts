import type { Grain } from '@grainular/grains';
import { createDirective } from '@grainular/nord';

/**
 * Keeps a checkbox or radio checked as a grain says. The property, not the
 * attribute: once a person has clicked, the attribute is no longer listened to.
 */
export const checkedWhen = (checked: Grain<boolean>) =>
  createDirective<HTMLInputElement>((input) => {
    input.checked = checked();
    return checked.subscribe((next) => {
      input.checked = next;
    });
  });
