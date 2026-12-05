import { processorNode } from '../instance/processor-node.factory.js';
import { processorSource } from '../instance/processor-source.js';
import { chooser } from './chooser.manifest.js';

const NAME = 'patchable-chooser';
const { count, banks } = chooser.inputs;

/* Where it stands is kept as written, which is how it is said and handed back. */
const source = processorSource({
  name: NAME,
  parameters: { count: count.default, banks: banks.default },
  start: `
    this.high = [false, false];
    this.reversing = false;
    this.bank = 0;
    this.at = [0, 0];
    this.recall = (text) => {
      try {
        const { bank = 0, at = [0, 0] } = JSON.parse(text);
        this.bank = bank;
        this.at = [at[0] ?? 0, at[1] ?? 0];
        this.written = text;
      } catch {
        // What cannot be read is as good as nothing kept.
      }
    };
    this.written = JSON.stringify({ bank: 0, at: [0, 0] });
    if (options.processorOptions.keep !== undefined) this.recall(options.processorOptions.keep);
  `,
  hear: `if (data.keep !== undefined) this.recall(data.keep);`,
  block: `
    const [[a], [b], [cv], [back]] = inputs;
    const many = Math.max(1, Math.round(parameters.count[0]));
    const lists = Math.max(1, Math.round(parameters.banks[0]));

    for (let i = 0; i < outputs[0][0].length; i += 1) {
      [a, b].forEach((gate, list) => {
        const up = gate !== undefined && gate[i] > 0.5;
        if (up && !this.high[list] && list < lists) {
          if (this.bank === list) this.at[list] = (this.at[list] + 1) % many;
          this.bank = list;
        }
        this.high[list] = up;
      });

      const reverse = back !== undefined && back[i] > 0.5;
      if (reverse && !this.reversing) this.at[this.bank] = (this.at[this.bank] + many - 1) % many;
      this.reversing = reverse;

      const whole = many * lists;
      const bank = this.bank % lists;
      const stepped = bank * many + (this.at[bank] % many) + Math.round((cv?.[i] ?? 0) * many);
      const picked = ((stepped % whole) + whole) % whole;
      outputs[0][0][i] = picked;
      for (let lamp = 0; lamp < 8; lamp += 1) {
        outputs[lamp + 1][0][i] = lamp !== picked % many ? 0 : picked < many ? 1 : -1;
      }
    }

    const written = JSON.stringify({ bank: this.bank, at: this.at });
    if (written !== this.written) {
      this.written = written;
      this.port.postMessage({ kind: 'keep', keep: written });
    }
  `,
});

export const createChooser = processorNode({
  name: NAME,
  source,
  manifest: chooser,
  keeps: true,
});
