/** What is selected: a control on the panel, or a node on the board behind it. */
export type Selection = {
  readonly part: 'control' | 'node';
  readonly id: string;
};
