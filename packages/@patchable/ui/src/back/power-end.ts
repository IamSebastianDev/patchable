/** Where a power cable can end: on a module, or in a header of a supply. */
export type PowerEnd =
  | { readonly module: string }
  | { readonly supply: string; readonly header: number };
