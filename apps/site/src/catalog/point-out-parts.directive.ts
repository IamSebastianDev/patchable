import { createDirective } from '@grainular/nord';

const events = ['pointerover', 'pointerout', 'focusin', 'focusout'] as const;

/** Shows the mark of each part whose entry is pointed at or focused, and no other. */
const pointOut = () => {
  const looked = new Set(
    [...document.querySelectorAll<HTMLElement>('[data-ref]:is(:hover, :focus)')].map(
      (entry) => entry.dataset['ref'],
    ),
  );

  document
    .querySelectorAll<HTMLElement>('[data-mark]')
    .forEach((mark) => mark.toggleAttribute('data-shown', looked.has(mark.dataset['mark'])));
};

/**
 * Ties a module's reference to its panel. The page itself is static, so this
 * listens to the document rather than to entries it did not draw.
 */
export const pointOutParts = createDirective(() => {
  events.forEach((event) => document.addEventListener(event, pointOut));

  return () => events.forEach((event) => document.removeEventListener(event, pointOut));
});
