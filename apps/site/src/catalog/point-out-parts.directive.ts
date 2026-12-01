import { createDirective } from '@grainular/nord';

const events = ['pointerover', 'pointerout', 'focusin', 'focusout'] as const;

/**
 * Which entry is being looked at, the first there is of these. The keyboard goes
 * before a pointer that may only be resting where the page scrolled to.
 */
const looks = ['[data-ref]:focus-visible', '[data-ref]:hover', '[data-ref]:focus'];

/**
 * Shows the mark of that one part. Only ever one: each fades the panel around
 * it, another's part included.
 */
const pointOut = () => {
  const entry = looks
    .map((selector) => document.querySelector<HTMLElement>(selector))
    .find(Boolean);

  document
    .querySelectorAll<HTMLElement>('[data-mark]')
    .forEach((mark) =>
      mark.toggleAttribute('data-shown', mark.dataset['mark'] === entry?.dataset['ref']),
    );
};

/**
 * Ties a module's reference to its panel. The page itself is static, so this
 * listens to the document rather than to entries it did not draw.
 */
export const pointOutParts = createDirective(() => {
  events.forEach((event) => document.addEventListener(event, pointOut));

  return () => events.forEach((event) => document.removeEventListener(event, pointOut));
});
