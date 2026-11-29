import { createDirective } from '@grainular/nord';

/**
 * Stands where a directive is left out. An empty string will not do inside a tag:
 * what follows it is then printed as text.
 */
export const noDirective = () => createDirective<HTMLElement>(() => undefined);
