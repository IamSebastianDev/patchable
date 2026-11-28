/** A navigator with what Chromium adds to it, which the DOM types do not know of yet. */
type Named = Partial<Navigator> & {
  readonly userAgentData?: { readonly brands: readonly { readonly brand: string }[] };
};

/**
 * Whether this is Google Chrome. Others built on Chromium say so under names of
 * their own, and the rest say nothing.
 */
export const isChrome = ({ userAgentData }: Named = navigator) =>
  userAgentData?.brands.some(({ brand }) => brand === 'Google Chrome') ?? false;
