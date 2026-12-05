import type { NodeType } from './registry.manifest.js';

/** The groups nodes are offered in, in the order they are listed. */
export const nodeGroups = [
  'Sources',
  'Play',
  'Sound',
  'Filters and shaping',
  'Levels and routing',
  'Modulation',
  'Sequencing',
  'Effects',
  'Output and utility',
  'Code',
] as const;

type Guide = {
  /** What it is called, for whoever picks it. */
  readonly title: string;
  readonly group: (typeof nodeGroups)[number];
  /** What it is for, in a sentence or two. */
  readonly description: string;
};

/** Each node type as it is introduced to someone. The type asks for every one. */
export const nodeGuide: Readonly<Record<NodeType, Guide>> = {
  diffuseReverb: {
    title: 'Stereo diffuse reverb',
    group: 'Effects',
    description:
      'Four stereo spaces with freeze, continuous size and decay, and a recirculation insert.',
  },
  pitchShift: {
    title: 'Stereo pitch shift',
    group: 'Effects',
    description: 'Transposes stereo audio by semitones, crossfading when its interval changes.',
  },
  oscillator: {
    title: 'Oscillator',
    group: 'Sources',
    description: 'A steady tone: sine, square, sawtooth or triangle.',
  },
  noise: {
    title: 'Noise',
    group: 'Sources',
    description: 'White noise, for wind, percussion and chance.',
  },
  macro: {
    title: 'Macro oscillator',
    group: 'Sources',
    description: 'One voice of eight kinds, from analog and FM to strings, shaped by three knobs.',
  },
  drum: {
    title: 'Drum',
    group: 'Sources',
    description: 'One drum of eight, from kick to bell, struck by a gate.',
  },
  constantSource: {
    title: 'Constant',
    group: 'Sources',
    description: 'A steady voltage, to offset a signal or set a value.',
  },
  midi: {
    title: 'MIDI in',
    group: 'Play',
    description: 'Notes from a MIDI device or the computer’s keys, as pitch, gate and more.',
  },
  gamepad: {
    title: 'Gamepad',
    group: 'Play',
    description: 'The sticks, triggers and buttons of a game controller, as signals and gates.',
  },
  keys: {
    title: 'Keys',
    group: 'Play',
    description: 'Turns an octave of buttons into pitch, gate and trigger.',
  },
  buffer: {
    title: 'Buffer',
    group: 'Sound',
    description:
      'Holds a sound for others to read: the last seconds of its input, or one from the library.',
  },
  player: {
    title: 'Player',
    group: 'Sound',
    description: 'Plays a buffer from any point at any pitch: once, looped or backwards.',
  },
  grains: {
    title: 'Grains',
    group: 'Sound',
    description: 'Plays a buffer as many short pieces, one for each trigger.',
  },
  waveform: {
    title: 'Waveform',
    group: 'Output and utility',
    description: 'Draws a buffer for a display, with where it is being read.',
  },
  scatter: {
    title: 'Scatter',
    group: 'Sequencing',
    description: 'Triggers at random or even times, from none to a dense cloud.',
  },
  crossfade: {
    title: 'Crossfade',
    group: 'Levels and routing',
    description: 'Blends from one signal to another.',
  },
  biquadFilter: {
    title: 'Filter',
    group: 'Filters and shaping',
    description: 'Cuts or lifts frequencies: low pass, high pass, band pass, shelves and notch.',
  },
  shaper: {
    title: 'Shaper',
    group: 'Filters and shaping',
    description: 'Bends a signal: clip, soften, fold, rectify or compare.',
  },
  limiter: {
    title: 'Limiter',
    group: 'Filters and shaping',
    description: 'Holds back whatever is louder than its threshold.',
  },
  gain: {
    title: 'Gain',
    group: 'Levels and routing',
    description:
      'Makes a signal louder or softer. At -1 it will invert; at 0, with a signal into gain, it will multiply the two.',
  },
  pan: {
    title: 'Pan',
    group: 'Levels and routing',
    description: 'Places a signal between left and right.',
  },
  channelMerger: {
    title: 'Stereo merge',
    group: 'Levels and routing',
    description: 'Joins two mono signals into a stereo one.',
  },
  selector: {
    title: 'Selector',
    group: 'Levels and routing',
    description: 'Lets one of eight signals through, chosen or stepped on by a gate.',
  },
  chooser: {
    title: 'Chooser',
    group: 'Levels and routing',
    description: 'Steps through a list or two by button, lights where it is, and remembers it.',
  },
  resonator: {
    title: 'Resonator',
    group: 'Sources',
    description: 'A bar, a bell or strings that ring when plucked or fed with sound.',
  },
  chance: {
    title: 'Looping chance',
    group: 'Modulation',
    description: 'New random values at each clock, or the same loop of them again, as you like.',
  },
  rhythm: {
    title: 'Rhythms of chance',
    group: 'Sequencing',
    description: 'A clock with jitter, and two rhythms of chance around it.',
  },
  distribution: {
    title: 'Distribution',
    group: 'Modulation',
    description: 'Gives random values a shape: bell, even or only the ends, leaning low or high.',
  },
  terrace: {
    title: 'Terrace',
    group: 'Modulation',
    description: 'Takes a jumping voltage from smooth curves to a few notes of a scale.',
  },
  contour: {
    title: 'Staged envelope',
    group: 'Modulation',
    description: 'An envelope with CV over every stage, and a gate and trigger for each.',
  },
  envelope: {
    title: 'Envelope',
    group: 'Modulation',
    description: 'Shapes a gate into attack, decay, sustain and release.',
  },
  lfo: {
    title: 'LFO',
    group: 'Modulation',
    description: 'A modulation wave that morphs from sine to square, with a reset.',
  },
  slew: {
    title: 'Slew',
    group: 'Modulation',
    description: 'Smooths sudden changes, for glides between notes.',
  },
  sampleHold: {
    title: 'Sample and hold',
    group: 'Modulation',
    description: 'Takes the value of a signal at each trigger, and holds it.',
  },
  random: {
    title: 'Random',
    group: 'Modulation',
    description: 'Four chance values per step, the same again under the same seed.',
  },
  sequencer: {
    title: 'Sequencer',
    group: 'Sequencing',
    description:
      'Counts steps at its own tempo, with swing, or at an outside clock. Wire it to Steps.',
  },
  steps: {
    title: 'Steps',
    group: 'Sequencing',
    description: 'Holds the pitch and gate of four steps of a sequence.',
  },
  clockDivider: {
    title: 'Clock divider',
    group: 'Sequencing',
    description: 'Slower clocks from a clock: every second, third, fourth and eighth pulse.',
  },
  logic: {
    title: 'Logic',
    group: 'Sequencing',
    description: 'And, or and xor of two gates, with the opposite at not.',
  },
  quantiser: {
    title: 'Quantiser',
    group: 'Sequencing',
    description: 'Snaps pitch to the nearest note of a scale.',
  },
  delay: {
    title: 'Delay',
    group: 'Effects',
    description: 'Plays a signal back later. Feed it to itself for echoes.',
  },
  reverb: {
    title: 'Reverb',
    group: 'Effects',
    description: 'Puts a signal in a room, with a tail that dies away.',
  },
  destination: {
    title: 'Speakers',
    group: 'Output and utility',
    description: 'The way out to be heard.',
  },
  supply: {
    title: 'Power supply',
    group: 'Output and utility',
    description: 'Powers a rack, which makes its module a supply.',
  },
  scope: {
    title: 'Scope',
    group: 'Output and utility',
    description: 'Watches two signals, for a display to draw.',
  },
  firmware: {
    title: 'Firmware',
    group: 'Code',
    description: 'Runs code of your own, once per sample.',
  },
};
