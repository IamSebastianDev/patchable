/** The name the processor goes by on the audio thread. */
export const SEQUENCER_PROCESSOR = 'patchable-sequencer';

/**
 * The sequencer follows its clock sample by sample, and so runs on the audio
 * thread. Outputs are `cv`, `gate`, then a lamp per step. Until the first clock,
 * and after a reset, no lamp is lit and the next clock plays the first step.
 */
export const sequencerSource = `
registerProcessor('${SEQUENCER_PROCESSOR}', class extends AudioWorkletProcessor {
  static get parameterDescriptors() {
    return ['length', 'step1', 'step2', 'step3', 'step4', 'step5', 'step6', 'step7', 'step8']
      .map((name) => ({ name, automationRate: 'k-rate', defaultValue: name === 'length' ? 8 : 0 }));
  }

  constructor() {
    super();
    this.step = 0;
    this.started = false;
    this.clock = false;
    this.reset = false;
    this.done = false;
    this.port.onmessage = () => { this.done = true; };
  }

  process([[clock], [reset]], outputs, parameters) {
    const [cv, gate, ...lamps] = outputs.map(([channel]) => channel);
    const length = Math.min(8, Math.max(1, Math.round(parameters.length[0])));

    for (let i = 0; i < cv.length; i += 1) {
      const ticking = clock !== undefined && clock[i] > 0.5;
      const resetting = reset !== undefined && reset[i] > 0.5;

      if (resetting && !this.reset) {
        this.step = 0;
        this.started = false;
      }
      if (ticking && !this.clock) {
        this.step = this.started ? (this.step + 1) % length : 0;
        this.started = true;
      }
      this.clock = ticking;
      this.reset = resetting;

      cv[i] = Math.round(parameters['step' + (this.step + 1)][0]) / 12;
      gate[i] = this.started && ticking ? 1 : 0;
      for (let lamp = 0; lamp < lamps.length; lamp += 1) {
        lamps[lamp][i] = this.started && lamp === this.step ? 1 : 0;
      }
    }

    return !this.done;
  }
});
`;
