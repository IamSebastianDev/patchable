type Source = {
  readonly name: string;
  /** Names and starting values of its parameters. */
  readonly parameters?: Readonly<Record<string, number>>;
  /** Statements run when it is made. */
  readonly start?: string;
  /** Statements run for each block, with `inputs`, `outputs` and `parameters`. */
  readonly block: string;
};

/**
 * Writes the source of a processor: what they all share, around what one does.
 * It runs until it is told to stop.
 */
export const processorSource = ({ name, parameters = {}, start = '', block }: Source) => `
registerProcessor('${name}', class extends AudioWorkletProcessor {
  static get parameterDescriptors() {
    return Object.entries(${JSON.stringify(parameters)}).map(([name, defaultValue]) =>
      ({ name, defaultValue, automationRate: 'k-rate' }));
  }

  constructor() {
    super();
    this.done = false;
    this.port.onmessage = () => { this.done = true; };
    ${start}
  }

  process(inputs, outputs, parameters) {
    ${block}
    return !this.done;
  }
});
`;
