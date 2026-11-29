import type { ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../parts/with-parts.js';

type Placed = { readonly id: string; readonly text: string; readonly x: number };

const knobs = [
  { id: 'x', text: 'X', x: 40, y: 82, min: 0, max: 1, default: 0.3, size: 34 },
  { id: 'y', text: 'Y', x: 100, y: 82, min: 0, max: 1, default: 0.2, size: 34 },
  { id: 'density', text: '!', x: 175, y: 82, min: 0, max: 1, default: 0.7, size: 52 },
  { id: 'range', text: 'Range', x: 250, y: 82, min: 0, max: 3, default: 1, size: 34 },
  { id: 'slide', text: 'Slide', x: 320, y: 82, min: 0, max: 0.2, default: 0.02, size: 34 },
  { id: 'tempo', text: 'Tempo', x: 40, y: 170, min: 20, max: 240, default: 120, size: 34 },
  { id: 'ticks', text: 'Ticks', x: 100, y: 170, min: 2, max: 5, default: 4, size: 34 },
  { id: 'loop', text: 'Loop', x: 160, y: 170, min: 4, max: 64, default: 16, size: 34 },
];

const lamps: readonly Placed[] = [
  { id: 'gate_lamp', text: 'Gate', x: 40 },
  { id: 'acc_lamp', text: 'Acc', x: 100 },
  { id: 'loop_lamp', text: 'Loop', x: 160 },
];

const inputs: readonly Placed[] = [
  { id: 'clock', text: 'Clock', x: 35 },
  { id: 'reset', text: 'Reset', x: 95 },
  { id: 'x_in', text: 'X', x: 155 },
  { id: 'y_in', text: 'Y', x: 215 },
  { id: 'density_in', text: '!', x: 275 },
];

const outputs: readonly Placed[] = [
  { id: 'note', text: 'Note', x: 35 },
  { id: 'vel', text: 'Vel', x: 95 },
  { id: 'gate', text: 'Gate', x: 155 },
  { id: 'acc', text: 'Acc', x: 215 },
  { id: 'beat', text: 'Beat', x: 275 },
  { id: 'start', text: 'Loop', x: 325 },
];

type Lettering = Placed & { readonly y: number; readonly plate?: boolean };

const lettering = ({ id, text, x, y, plate = false }: Lettering) => ({
  id: `${id}_name`,
  kind: 'label' as const,
  text,
  plate,
  x,
  y,
});

const color = 'mustard' as const;

const controls: ModuleSpec['controls'] = [
  ...knobs.map(({ text: _text, ...knob }) => ({ ...knob, kind: 'knob' as const, color })),
  {
    id: 'algo',
    kind: 'switch',
    appearance: 'rotary',
    options: ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'],
    labels: ['Rand', 'Walk', 'Wobble', 'Stomp', 'Arp', 'Climb', 'Trance', 'Hold'],
    default: 'd',
    color,
    x: 245,
    y: 188,
  },
  {
    id: 'scale',
    kind: 'switch',
    appearance: 'rotary',
    options: ['maj', 'min', 'dor', 'blu', 'pen', 'maj3', 'min3', 'chr'],
    labels: ['Maj', 'Min', 'Dor', 'Blues', 'Penta', 'Maj 3', 'Min 3', 'Chrom'],
    default: 'pen',
    color,
    x: 317,
    y: 188,
  },
  { id: 'algo_screen', kind: 'display', size: 64, color, x: 245, y: 148 },
  { id: 'scale_screen', kind: 'display', size: 64, color, x: 317, y: 148 },
  { id: 'algo_name', kind: 'label', text: 'Way', x: 245, y: 224 },
  { id: 'scale_name', kind: 'label', text: 'Scale', x: 317, y: 224 },
  ...lamps.map(({ id, x }) => ({
    id,
    kind: 'led' as const,
    behaviour: 'gate' as const,
    threshold: 0.1,
    color,
    x,
    y: 224,
  })),
  ...inputs.map(({ id, x }) => ({
    id,
    kind: 'jack' as const,
    dir: 'in' as const,
    x,
    y: 289,
    color,
  })),
  ...outputs.map(({ id, x }) => ({
    id,
    kind: 'jack' as const,
    dir: 'out' as const,
    x,
    y: 346,
    color,
  })),
  ...knobs.map(({ id, text, x, y, size }) => lettering({ id, text, x, y: y + size / 2 + 12 })),
  ...lamps.map((lamp) => lettering({ ...lamp, y: 240 })),
  ...inputs.map((jack) => lettering({ ...jack, y: 267 })),
  ...outputs.map((jack) => lettering({ ...jack, y: 322, plate: true })),
];

/** Arithmetic parts, by name: a `gain` multiplies, a constant adds, `step` compares. */
const times = (id: string, gain: number) => ({ id, type: 'gain', params: { gain } });
const constant = (id: string, offset: number) => ({
  id,
  type: 'constantSource',
  params: { offset },
});
const shape = (id: string, curve: string) => ({ id, type: 'shaper', params: { curve } });

const parts: PartTexts = {
  x: ['X', 'Chooses and shapes the melody.'],
  y: ['Y', 'Chooses and shapes the melody too.'],
  density: ['Density', 'How many of the steps sound.'],
  range: ['Range', 'How far the melody spreads in pitch.'],
  slide: ['Slide', 'How slowly the sliding notes glide.'],
  tempo: ['Tempo', 'Beats per minute.'],
  ticks: ['Ticks', 'Steps to each beat.'],
  loop: ['Loop', 'Steps before the melody comes round again.'],
  algo: ['Way', 'How the melody is made.'],
  scale: ['Scale', 'The notes the melody uses.'],
  clock: ['Clock', 'An outside clock: each pulse is a step.'],
  reset: ['Reset', 'Starts the loop again.'],
  x_in: ['X CV', 'Added to X.'],
  y_in: ['Y CV', 'Added to Y.'],
  density_in: ['Density CV', 'Added to Density.'],
  note: ['Note', 'The pitch, 1 per octave.'],
  vel: ['Velocity', 'How hard each note is played, higher on accents.'],
  gate: ['Gate', 'On while a step sounds.'],
  acc: ['Accent', 'On for the accented steps.'],
  beat: ['Beat', 'A pulse every fourth step.'],
  start: ['Loop start', 'A pulse as the loop begins.'],
};

/**
 * A procedural sequencer: no notes are set, they follow from where the knobs
 * stand. The same settings always play the same loop. `X` and `Y` choose and
 * shape the melody, `!` sets how many of its steps sound, and the eight ways of
 * making one are chosen beside the scale. `Note` is 1 per octave.
 *
 * Everything in it is a general part: a counter, chance that repeats, and
 * arithmetic.
 */
export const wednesday: ModuleSpec = withParts(parts)({
  name: 'Wednesday',
  description: 'Procedural sequencer for repeating melodies and gates.',
  label: 'WEDNESDAY',
  category: 'Sources',
  tags: ['sequencer', 'generative', 'melody'],
  hp: 24,
  color: 'graphite',
  finish: 'lit',
  controls,
  nodes: [
    { id: 'seq', type: 'sequencer' },
    // What the knobs say, with whatever is patched in added to it.
    constant('x_sum', 0),
    constant('y_sum', 0),
    constant('density_sum', 0),
    times('y_seed', 37),
    { id: 'chance', type: 'random' },

    // Pitches come round every eight steps, which is what makes them a tune;
    // which steps sound, and how, goes on changing over the whole loop.
    { id: 'motif', type: 'sequencer', params: { length: 8 } },
    { id: 'tune', type: 'random' },

    // Walk: the step times a slope, folded back and forth.
    times('x_slope', 0.4),
    times('walk', 0.07),
    shape('walk_fold', 'fold'),
    constant('one', 1),
    times('walk_half', 0.5),

    // Wobble: two folds that do not line up.
    times('y_slope', 0.3),
    times('wobble_a', 0.21),
    times('wobble_b', 0.57),
    shape('fold_a', 'fold'),
    shape('fold_b', 'fold'),
    constant('two', 2),
    times('wobble', 0.25),

    // Stomp: the root, but for the steps that leave it.
    constant('rarely', -0.65),
    shape('leaves', 'step'),
    times('stomp', 0),

    // Arp: up and down three notes.
    times('arp', 0.66),
    shape('arp_fold', 'fold'),
    constant('arp_up', 1),
    times('arp_half', 0.3),

    // Climb and trance: counters of their own, up a run of seven or of three.
    { id: 'run', type: 'sequencer', params: { length: 7 } },
    times('climb', 0.14),
    { id: 'three', type: 'sequencer', params: { length: 3 } },
    times('trance', 0.29),

    // Hold: a chance taken at each beat and kept for it.
    { id: 'held', type: 'sampleHold' },

    { id: 'pick', type: 'selector' },
    // The first step of a loop is the root.
    times('not_first', -1),
    constant('anew', 1),
    times('rooted', 0),
    // A note is taken as its step begins, and so is how full the line is.
    { id: 'note_held', type: 'sampleHold' },
    { id: 'density_held', type: 'sampleHold' },
    times('span', 1),
    constant('seldom', -0.94),
    shape('jump', 'step'),
    { id: 'snap', type: 'quantiser' },
    { id: 'glide', type: 'slew' },

    // Which steps sound, and which of those are accented.
    times('less', -1),
    shape('sounds', 'step'),
    times('gated', 0),
    times('less_d', -1),
    constant('accents', 0.2),
    shape('accented', 'step'),
    times('accent', 0),
    constant('soft', 0.4),
    times('louder', 0.35),

    // The first step of the loop, and every beat.
    // Some notes slide into the next, the rest step.
    constant('often', -0.72),
    shape('slides', 'step'),
    times('slid', 0),
    times('unslid', -1),
    constant('whole', 1),
    times('stepped', 0),

    times('breath', 0.25),

    times('back', -1),
    constant('half', 0.5),
    shape('first', 'step'),
    times('opening', 0),
    { id: 'beats', type: 'clockDivider' },
  ],
  wires: [
    ['clock', 'seq.clock'],
    ['reset', 'seq.reset'],
    ['tempo', 'seq.tempo'],
    ['ticks', 'seq.ticks'],
    ['loop', 'seq.length'],

    ['x', 'x_sum.offset'],
    ['x_in', 'x_sum.offset'],
    ['y', 'y_sum.offset'],
    ['y_in', 'y_sum.offset'],
    ['density', 'density_sum.offset'],
    ['density_in', 'density_sum.offset'],

    ['y_sum.out', 'y_seed.in'],
    ['seq.position', 'chance.position'],
    ['x_sum.out', 'chance.seed'],
    ['y_seed.out', 'chance.seed'],
    ['seq.gate', 'motif.clock'],
    // The start of the loop starts the motif again, or they would drift apart.
    ['opening.out', 'motif.reset'],
    ['motif.position', 'tune.position'],
    ['x_sum.out', 'tune.seed'],
    ['y_seed.out', 'tune.seed'],

    ['x_sum.out', 'x_slope.in'],
    ['x_slope.out', 'walk.gain'],
    ['seq.position', 'walk.in'],
    ['walk.out', 'walk_fold.in'],
    ['walk_fold.out', 'walk_half.in'],
    ['one.out', 'walk_half.in'],

    ['y_sum.out', 'y_slope.in'],
    ['y_slope.out', 'wobble_a.gain'],
    ['seq.position', 'wobble_a.in'],
    ['seq.position', 'wobble_b.in'],
    ['wobble_a.out', 'fold_a.in'],
    ['wobble_b.out', 'fold_b.in'],
    ['fold_a.out', 'wobble.in'],
    ['fold_b.out', 'wobble.in'],
    ['two.out', 'wobble.in'],

    ['tune.c', 'leaves.in'],
    ['rarely.out', 'leaves.in'],
    ['tune.a', 'stomp.in'],
    ['leaves.out', 'stomp.gain'],

    ['tune.a', 'pick.a'],
    ['walk_half.out', 'pick.b'],
    ['wobble.out', 'pick.c'],
    ['stomp.out', 'pick.d'],
    ['algo', 'pick.choice'],
    ['algo', 'algo_screen'],
    ['scale', 'scale_screen'],

    ['seq.position', 'arp.in'],
    ['arp.out', 'arp_fold.in'],
    ['arp_fold.out', 'arp_half.in'],
    ['arp_up.out', 'arp_half.in'],
    ['arp_half.out', 'pick.e'],

    ['seq.gate', 'run.clock'],
    ['reset', 'run.reset'],
    ['run.position', 'climb.in'],
    ['climb.out', 'pick.f'],
    ['seq.gate', 'three.clock'],
    ['reset', 'three.reset'],
    ['three.position', 'trance.in'],
    ['trance.out', 'pick.g'],
    ['tune.c', 'trance.in'],

    ['tune.a', 'held.in'],
    ['beats.div4', 'held.trigger'],
    ['held.out', 'pick.h'],

    ['pick.out', 'span.in'],
    ['range', 'span.gain'],
    ['tune.d', 'jump.in'],
    ['seldom.out', 'jump.in'],
    ['first.out', 'not_first.in'],
    ['not_first.out', 'rooted.gain'],
    ['anew.out', 'rooted.gain'],
    ['span.out', 'rooted.in'],
    ['jump.out', 'rooted.in'],
    ['rooted.out', 'snap.in'],
    ['scale', 'snap.scale'],
    ['snap.out', 'note_held.in'],
    ['seq.gate', 'note_held.trigger'],
    ['note_held.out', 'glide.in'],
    ['slide', 'glide.rise'],
    ['slide', 'glide.fall'],

    // note = glided where this step slides, and as snapped where it does not.
    ['chance.b', 'slides.in'],
    ['often.out', 'slides.in'],
    ['glide.out', 'slid.in'],
    ['slides.out', 'slid.gain'],
    ['slides.out', 'unslid.in'],
    ['unslid.out', 'stepped.gain'],
    ['whole.out', 'stepped.gain'],
    ['note_held.out', 'stepped.in'],
    ['slid.out', 'note'],
    ['stepped.out', 'note'],

    ['chance.b', 'less.in'],
    ['less.out', 'sounds.in'],
    ['density_sum.out', 'density_held.in'],
    ['seq.gate', 'density_held.trigger'],
    ['density_held.out', 'sounds.in'],
    ['seq.gate', 'gated.in'],
    ['sounds.out', 'gated.gain'],
    ['gated.out', 'gate'],
    ['gated.out', 'gate_lamp'],

    ['chance.d', 'less_d.in'],
    ['less_d.out', 'accented.in'],
    ['accents.out', 'accented.in'],
    ['gated.out', 'accent.in'],
    ['accented.out', 'accent.gain'],
    ['accent.out', 'acc'],
    ['accent.out', 'acc_lamp'],
    ['soft.out', 'vel'],
    ['chance.c', 'breath.in'],
    ['breath.out', 'vel'],
    ['accent.out', 'louder.in'],
    ['louder.out', 'vel'],

    ['seq.position', 'back.in'],
    ['back.out', 'first.in'],
    ['half.out', 'first.in'],
    ['seq.gate', 'opening.in'],
    ['first.out', 'opening.gain'],
    ['opening.out', 'start'],
    ['opening.out', 'loop_lamp'],
    ['seq.gate', 'beats.clock'],
    ['beats.div4', 'beat'],
  ],
});
