/** What is known about the module being edited and where it is kept. */
export type SaveState = {
  /** Its id in the library, if it has been saved there. */
  readonly id: string | undefined;
  /** The module as it was last saved or opened, written out. */
  readonly text: string;
};
