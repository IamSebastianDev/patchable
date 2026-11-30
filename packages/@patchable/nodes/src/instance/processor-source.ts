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
 *
 * The audio thread's `sampleRate` is slow to ask for, and processors ask sample
 * by sample. It never changes, so it is asked once here, and the name stands for
 * that in all that follows.
 */
export const processorSource = ({
  name,
  parameters = {},
  start = '',
  block,
  hear = '',
}: Source) => `
const sampleRate = globalThis.sampleRate;

registerProcessor('${name}', class extends AudioWorkletProcessor {
  static get parameterDescriptors() {
    return Object.entries(${JSON.stringify(parameters)}).map(([name, defaultValue]) =>
      ({ name, defaultValue, automationRate: 'k-rate' }));
  }

  constructor(options) {
    super();
    this.done = false;
    // Parameters a signal is added to, held within what each may be.
    this.ranges = options?.processorOptions?.ranges ?? [];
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
    for (const [name, min, max] of this.ranges) {
      parameters[name][0] = Math.min(max, Math.max(min, parameters[name][0]));
    }
    ${block}
    return !this.done;
  }
});
`;
