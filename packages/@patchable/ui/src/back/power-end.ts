/** Where a power cable can end: on a module, or in a header of the supply. */
export type PowerEnd = { readonly module: string } | { readonly header: number };
