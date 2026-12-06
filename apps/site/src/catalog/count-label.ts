/** "48 modules" while everything shows, "6 of 48" once something is filtered out. */
export const countLabel = (shown: number, total: number) =>
  shown === total ? `${total} modules` : `${shown} of ${total}`;
