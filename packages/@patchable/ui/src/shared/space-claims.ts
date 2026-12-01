/**
 * Where Space keeps its own use: where it is typed, or picks from a list or menu.
 * Anywhere else, a button just clicked included, it is free for the page. A file
 * field is such a button: after an import it still has the focus.
 */
export const spaceClaims =
  'input:not([type=checkbox], [type=radio], [type=range], [type=file]), textarea, select, dialog, [popover]';
