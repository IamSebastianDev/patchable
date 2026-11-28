/** The name the processor goes by on the audio thread. */
export const SEQUENCER_PROCESSOR = 'patchable-sequencer';

/**
 * The sequencer follows its clock sample by sample, and so runs on the audio
 * thread. Inputs are `clock`, `reset`, `run`, then a mute per step; one with
 * nothing wired to it has no channel. Outputs are `cv`, `gate`, then a lamp per
 * step.
 *
 * Its own clock waits a moment for an outside one, and takes over again when
 * that one has been quiet for a few seconds.
 */
export const sequencerSource = `
const SCALES = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
  [0, 2, 4, 5, 7, 9, 11],
  [0, 2, 3, 5, 7, 8, 10],
  [0, 3, 5, 7, 10],
];
const STEPS = ['step1', 'step2', 'step3', 'step4', 'step5', 'step6', 'step7', 'step8'];
const WAIT = 0.02;
const QUIET = 4;

registerProcessor('${SEQUENCER_PROCESSOR}', class extends AudioWorkletProcessor {
  static get parameterDescriptors() {
    const initial = { length: 8, tempo: 120, gateLength: 0.5, scale: 0 };
    return ['length', 'tempo', 'gateLength', 'scale',
      'step1', 'step2', 'step3', 'step4', 'step5', 'step6', 'step7', 'step8']
      .map((name) => ({ name, automationRate: 'k-rate', defaultValue: initial[name] ?? 0 }));
  }

  constructor() {
    super();
    this.step = 0;
    this.started = false;
    this.high = false;
    this.reset = false;
    this.phase = 0;
    this.since = QUIET - WAIT;
    this.done = false;
    this.port.onmessage = () => { this.done = true; };
  }

  advance(length) {
    this.step = this.started ? (this.step + 1) % length : 0;
    this.started = true;
  }

  process(inputs, outputs, parameters) {
    const [clock, reset, run, ...mutes] = inputs.map(([channel]) => channel);
    const [cv, gate, ...lamps] = outputs.map(([channel]) => channel);
    const length = Math.min(8, Math.max(1, Math.round(parameters.length[0])));
    const period = 15 / parameters.tempo[0];
    const scale = SCALES[parameters.scale[0]] ?? SCALES[0];
    // Settings hold for a block, so each step's pitch is worked out once for it.
    const pitches = STEPS.map((name) => {
      let note = Math.round(parameters[name][0]);
      while (!scale.includes(((note % 12) + 12) % 12)) note -= 1;
      return note / 12;
    });

    for (let i = 0; i < cv.length; i += 1) {
      const running = run === undefined || run[i] > 0.5;
      const ticking = clock !== undefined && clock[i] > 0.5;
      const resetting = reset !== undefined && reset[i] > 0.5;

      if (resetting && !this.reset) {
        this.step = 0;
        this.started = false;
        this.phase = 0;
      }
      this.reset = resetting;

      this.since += 1 / sampleRate;
      if (ticking && !this.high) {
        this.since = 0;
        if (running) this.advance(length);
      }
      this.high = ticking;

      const own = this.since >= QUIET;
      if (own && running) {
        if (!this.started || this.phase >= period) {
          this.phase = this.started ? this.phase - period : 0;
          this.advance(length);
        }
        this.phase += 1 / sampleRate;
      }

      cv[i] = pitches[this.step];

      const open = own ? this.phase <= period * parameters.gateLength[0] : ticking;
      const mute = mutes[this.step];
      const sounding = mute === undefined || mute[i] > 0.5;
      gate[i] = running && this.started && open && sounding ? 1 : 0;

      for (let lamp = 0; lamp < lamps.length; lamp += 1) {
        lamps[lamp][i] = this.started && lamp === this.step ? 1 : 0;
      }
    }

    return !this.done;
  }
});
`;
