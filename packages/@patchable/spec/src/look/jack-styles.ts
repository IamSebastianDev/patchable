/**
 * The nut a patch jack is screwed down with. The first is what one is where it
 * does not say: each finish's own.
 */
export const jackStyles = ['hex', 'knurled', 'black'] as const;

export type JackStyle = (typeof jackStyles)[number];
