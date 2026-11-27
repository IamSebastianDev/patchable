export type FormControl = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

/** Narrows an element or event target to something that holds a typed value. */
export const isFormControl = (node: unknown): node is FormControl =>
  node instanceof HTMLInputElement ||
  node instanceof HTMLSelectElement ||
  node instanceof HTMLTextAreaElement;
