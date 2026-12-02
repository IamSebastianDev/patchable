import { processorNode } from '../instance/processor-node.factory.js';
import { processorSource } from '../instance/processor-source.js';
import { diffuseReverb } from './diffuse-reverb.manifest.js';

const NAME = 'patchable-diffuse-reverb';
const parameters = Object.fromEntries(
  Object.entries(diffuseReverb.inputs).flatMap(([name, port]) =>
    'default' in port ? [[name, port.default]] : [],
  ),
);

/*
 * Eight unequal delays exchange energy through a Householder reflection. Two
 * orthogonal projections are exposed as an insert: replacing those components
 * leaves the other six alone. This is a reverb building block; pitch shifting,
 * dry mixing, control sources and the panel live outside it.
 */
const source = processorSource({
  name: NAME,
  parameters,
  start: `
    this.capacity = Math.ceil(sampleRate * 0.8) + 2;
    this.lines = Array.from({ length: 8 }, () => new Float32Array(this.capacity));
    this.predelay = Array.from({ length: 2 }, () => new Float32Array(this.capacity));
    this.diffusers = Array.from({ length: 4 }, () => new Float32Array(this.capacity));
    this.times = [0.0297, 0.0371, 0.0411, 0.0437, 0.0531, 0.0613, 0.0719, 0.0797];
    this.delays = new Float64Array(8);
    this.frozenDelays = new Float64Array(8);
    this.targets = new Float64Array(8);
    this.low = new Float64Array(8);
    this.values = new Float64Array(8);
    this.gains = new Float64Array(8);
    this.highGains = new Float64Array(8);
    this.injectL = [1, 1, -1, -1, 1, 1, -1, -1];
    this.injectR = [1, -1, 1, -1, 1, -1, 1, -1];
    this.listenL = [1, 1, 1, 1, -1, -1, -1, -1];
    this.listenR = [1, -1, -1, 1, 1, -1, -1, 1];
    this.profiles = [
      { scale: 0.48, early: 0.48, scatter: 0.42 }, // Room
      { scale: 0.8, early: 0.02, scatter: 0.76 }, // Plate
      { scale: 1, early: 0.18, scatter: 0.64 }, // Hall
      { scale: 1.65, early: 0, scatter: 0.78 }, // Cloud
    ];
    this.settings = {};
    this.target = {};
    this.smoothing = {
      size: 0.1, decay: 0.02, preDelay: 0.1, diffusion: 0.02,
      tone: 0.02, mode: 0.25, insert: 0.02, aux: 0.02,
    };
    this.diffTimes = [0.0031, 0.0077, 0.0043, 0.0097];
    this.heard = new Float64Array(4);
    this.previous = new Float64Array(4);
    this.dc = new Float64Array(4);
    this.write = 0;
    this.hold = 0;
    this.wasHeld = false;
    this.wasClear = false;
    this.clearLeft = 0;
    this.cleared = false;
    this.wet = 1;
    this.initial = true;
    this.within = (value, low, high) => Math.min(high, Math.max(low, value));
    this.read = (buffer, delay) => {
      const position = (this.write - delay + this.capacity) % this.capacity;
      const at = Math.floor(position);
      const fraction = position - at;
      return buffer[at] + (buffer[(at + 1) % this.capacity] - buffer[at]) * fraction;
    };
    this.limit = (value) => {
      const level = Math.abs(value);
      return level <= 1.6 ? value : Math.sign(value) * (1.6 + 0.4 * Math.tanh((level - 1.6) * 2.5));
    };
    this.reset = () => {
      for (const buffer of this.lines) buffer.fill(0);
      for (const buffer of this.predelay) buffer.fill(0);
      for (const buffer of this.diffusers) buffer.fill(0);
      this.low.fill(0);
      this.previous.fill(0);
      this.dc.fill(0);
    };
  `,
  block: `
    const [[left], [right], [insertL], [insertR], [auxL], [auxR], [freeze], [clear], [sizeCv], [decayCv], [toneCv]] = inputs;
    const [[outL], [outR], [tapL], [tapR], [heldOut], [clearOut]] = outputs;
    // Collect the requested settings without allocating a new target each block.
    const { settings, target } = this;
    target.size = this.within(parameters.size[0] * 2 ** (sizeCv?.[0] ?? 0), 0.25, 4);
    target.decay = this.within(parameters.decay[0] * 2 ** (decayCv?.[0] ?? 0), 0.3, 60);
    target.preDelay = parameters.preDelay[0];
    target.diffusion = parameters.diffusion[0];
    target.tone = this.within(parameters.tone[0] * 2 ** (toneCv?.[0] ?? 0), 500, Math.min(18000, sampleRate * 0.45));
    target.mode = parameters.mode[0];
    target.insert = parameters.insert[0];
    target.aux = parameters.aux[0];

    // Freeze leaves the requests pending; each setting resumes at its own rate.
    const heldAtStart = (freeze?.[0] ?? 0) > 0.5;
    if (this.initial) Object.assign(settings, target);
    if (!heldAtStart) {
      for (const name in target) {
        const ease = 1 - Math.exp(-4.6 * outL.length / (this.smoothing[name] * sampleRate));
        settings[name] += (target[name] - settings[name]) * ease;
      }
    }

    // Blend the reflection profile, then prepare the late-field coefficients.
    const mode = this.within(settings.mode, 0, 3);
    const index = Math.floor(mode);
    const first = this.profiles[index];
    const second = this.profiles[Math.min(3, index + 1)];
    const along = mode - index;
    const scale = (first.scale + (second.scale - first.scale) * along) * settings.size;
    const early = first.early + (second.early - first.early) * along;
    const scatter = (first.scatter + (second.scatter - first.scatter) * along) * settings.diffusion;
    const pole = 1 - Math.exp(-2 * Math.PI * settings.tone / sampleRate);
    const dcPole = Math.exp(-2 * Math.PI * 20 / sampleRate);
    const sizeEase = 1 - Math.exp(-4.6 / (0.1 * sampleRate));
    const norm = 1 / Math.sqrt(8);
    for (let n = 0; n < 8; n++) {
      this.targets[n] = Math.max(2, this.times[n] * scale * sampleRate);
      this.gains[n] = Math.exp(-6.907755 * this.targets[n] / (sampleRate * settings.decay));
      this.highGains[n] = Math.exp(-6.907755 * this.targets[n] / (sampleRate * settings.decay * 0.25));
      if (this.initial) this.delays[n] = this.targets[n];
    }
    this.initial = false;

    for (let i = 0; i < outL.length; i++) {
      const held = (freeze?.[i] ?? 0) > 0.5;
      const clearing = (clear?.[i] ?? 0) > 0.5;
      if (held && !this.wasHeld) for (let n = 0; n < 8; n++) this.frozenDelays[n] = Math.round(this.delays[n]);
      if (clearing && !this.wasClear) {
        this.clearLeft = Math.max(outL.length * 2, Math.ceil(sampleRate * 0.01));
        this.cleared = false;
      }
      this.wasHeld = held;
      this.wasClear = clearing;
      const emptying = clearing || this.clearLeft > 0;
      if (this.clearLeft > 0) this.clearLeft--;
      if (emptying && this.clearLeft === 0 && !this.cleared) {
        this.reset();
        this.cleared = true;
      }
      this.hold += Math.max(-1 / (0.1 * sampleRate), Math.min(1 / (0.02 * sampleRate), Number(held) - this.hold));
      this.wet += Math.max(-1 / (0.01 * sampleRate), Math.min(1 / (0.02 * sampleRate), Number(!emptying) - this.wet));
      const admit = emptying ? 0 : 1 - this.hold;
      heldOut[i] = held ? 1 : 0;
      clearOut[i] = emptying ? 1 : 0;

      // Remove DC from excitation, never from a captured lossless circulation.
      this.heard[0] = left?.[i] ?? 0;
      this.heard[1] = right?.[i] ?? 0;
      this.heard[2] = auxL?.[i] ?? 0;
      this.heard[3] = auxR?.[i] ?? 0;
      for (let side = 0; side < 4; side++) {
        const value = this.limit(this.heard[side]);
        const passed = value - this.previous[side] + dcPole * this.dc[side];
        this.previous[side] = value;
        this.dc[side] = passed;
      }
      this.predelay[0][this.write] = this.dc[0] * admit;
      this.predelay[1][this.write] = this.dc[1] * admit;
      let exciteL = this.read(this.predelay[0], settings.preDelay * sampleRate);
      let exciteR = this.read(this.predelay[1], settings.preDelay * sampleRate);
      // Two allpasses per side build density without losing stereo identity.
      for (let stage = 0; stage < 4; stage++) {
        const input = stage < 2 ? exciteL : exciteR;
        const buffer = this.diffusers[stage];
        const delayed = this.read(buffer, this.diffTimes[stage] * settings.size * sampleRate);
        const value = delayed - scatter * input;
        buffer[this.write] = input + scatter * value;
        if (stage < 2) exciteL = value;
        else exciteR = value;
      }
      exciteL = (exciteL + this.dc[2] * settings.aux) * admit * 0.5;
      exciteR = (exciteR + this.dc[3] * settings.aux) * admit * 0.5;

      let sum = 0;
      for (let n = 0; n < 8; n++) {
        const wanted = held ? this.frozenDelays[n] : this.targets[n];
        const difference = wanted - this.delays[n];
        this.delays[n] = Math.abs(difference) < 0.0000001 ? wanted : this.delays[n] + difference * sizeEase;
        const value = this.read(this.lines[n], this.delays[n]);
        this.low[n] += pole * (value - this.low[n]);
        const damped = this.low[n] * this.gains[n] + (value - this.low[n]) * this.highGains[n];
        this.values[n] = damped + (value - damped) * this.hold;
        sum += this.values[n];
      }
      let projectionL = 0, projectionR = 0, wetL = 0, wetR = 0;
      for (let n = 0; n < 8; n++) {
        const reflected = sum / 4 - this.values[n];
        projectionL += reflected * this.injectL[n] * norm;
        projectionR += reflected * this.injectR[n] * norm;
        wetL += this.values[n] * this.listenL[n] * norm;
        wetR += this.values[n] * this.listenR[n] * norm;
      }
      const blend = settings.insert * (1 - this.hold);
      const replacedL = (this.limit(insertL?.[i] ?? 0) - projectionL) * blend;
      const replacedR = (this.limit(insertR?.[i] ?? 0) - projectionR) * blend;
      for (let n = 0; n < 8; n++) {
        const reflected = sum / 4 - this.values[n];
        const injected = (exciteL + replacedL) * this.injectL[n] * norm + (exciteR + replacedR) * this.injectR[n] * norm;
        this.lines[n][this.write] = emptying && this.cleared ? 0 : this.limit(reflected + injected);
      }
      // Early reflections share the input history; Cloud leaves only the build-up.
      const earlyL = this.read(this.predelay[0], (settings.preDelay + 0.0073 * settings.size) * sampleRate)
        + this.read(this.predelay[1], (settings.preDelay + 0.0197 * settings.size) * sampleRate) * 0.5;
      const earlyR = this.read(this.predelay[1], (settings.preDelay + 0.0091 * settings.size) * sampleRate)
        - this.read(this.predelay[0], (settings.preDelay + 0.0173 * settings.size) * sampleRate) * 0.5;
      outL[i] = this.limit(wetL + earlyL * early * admit) * this.wet;
      outR[i] = this.limit(wetR + earlyR * early * admit) * this.wet;
      tapL[i] = this.limit(projectionL) * this.wet;
      tapR[i] = this.limit(projectionR) * this.wet;
      this.write = (this.write + 1) % this.capacity;
    }
  `,
});

export const createDiffuseReverb = processorNode({ name: NAME, source, manifest: diffuseReverb });
