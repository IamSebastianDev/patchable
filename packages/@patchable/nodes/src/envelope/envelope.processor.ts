/** The name the processor goes by on the audio thread. */
export const ENVELOPE_PROCESSOR = 'patchable-envelope';

/**
 * The envelope itself, which has to follow its gate sample by sample and so runs
 * on the audio thread. It is source text, loaded from a blob, so that there is no
 * file for an app to serve. The attack is a straight line; decay and release
 * close in on their target, all but arriving after their time.
 */
export const envelopeSource = `
registerProcessor('${ENVELOPE_PROCESSOR}', class extends AudioWorkletProcessor {
  static get parameterDescriptors() {
    // A signal added to one is held within what it may be.
    return [['attack', 0.001, 10], ['decay', 0.001, 10], ['sustain', 0, 1], ['release', 0.001, 10]].map(
      ([name, minValue, maxValue]) =>
        // A default has to be within its range to be taken.
        ({ name, minValue, maxValue, defaultValue: minValue, automationRate: 'k-rate' }),
    );
  }

  constructor() {
    super();
    this.level = 0;
    this.high = false;
    this.rising = false;
    this.done = false;
    this.port.onmessage = () => { this.done = true; };
  }

  process([[gate]], [[out]], { attack, decay, sustain, release }) {
    const rise = 1 / (attack[0] * sampleRate);
    const fall = 1 - Math.exp(-4.6 / (decay[0] * sampleRate));
    const fade = 1 - Math.exp(-4.6 / (release[0] * sampleRate));

    for (let i = 0; i < out.length; i += 1) {
      const on = gate !== undefined && gate[i] > 0.5;
      if (on && !this.high) this.rising = true;
      this.high = on;

      if (!on) {
        this.rising = false;
        this.level -= this.level * fade;
      } else if (this.rising) {
        this.level = Math.min(1, this.level + rise);
        this.rising = this.level < 1;
      } else {
        this.level += (sustain[0] - this.level) * fall;
      }

      out[i] = this.level;
    }

    return !this.done;
  }
});
`;
