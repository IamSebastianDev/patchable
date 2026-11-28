type Source = {
  readonly name: string;
  /** Names and starting values of its parameters. */
  readonly parameters?: Readonly<Record<string, number>>;
  /** Statements run when it is made. */
  readonly start?: string;
  /** Statements run for each block, with `inputs`, `outputs` and `parameters`. */
  readonly block: string;
  /** Statements run when it is told something, with `data`. */
  readonly hear?: string;
};

/**
 * Writes the source of a processor: what they all share, around what one does.
 * It runs until it is told to stop.
 */
export const processorSource = ({
  name,
  parameters = {},
  start = '',
  block,
  hear = '',
}: Source) => `
registerProcessor('${name}', class extends AudioWorkletProcessor {
  static get parameterDescriptors() {
    return Object.entries(${JSON.stringify(parameters)}).map(([name, defaultValue]) =>
      ({ name, defaultValue, automationRate: 'k-rate' }));
  }

  constructor(options) {
    super();
    this.done = false;
    this.port.onmessage = ({ data }) => {
      if (data === 'stop') {
        this.done = true;
        return;
      }
      ${hear}
    };
    ${start}
  }

  process(inputs, outputs, parameters) {
    ${block}
    return !this.done;
  }
});
`;
