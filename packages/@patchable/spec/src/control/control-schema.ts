import * as v from 'valibot';
import { blends } from '../look/blends.js';
import { colors } from '../look/colors.js';
import { decalShapes } from '../look/decal-shapes.js';
import { displayStyles } from '../look/display-styles.js';
import { jackStyles } from '../look/jack-styles.js';
import { knobStyles } from '../look/knob-styles.js';
import { sliderStyles } from '../look/slider-styles.js';
import { labelStyles } from '../look/label-styles.js';
import { ledBehaviours } from '../look/led-behaviours.js';
import { meterStyles } from '../look/meter-styles.js';
import { socketTypes } from '../look/socket-types.js';
import { valueFormats } from '../look/value-formats.js';
import { GroupNameSchema } from '../shared/group-name-schema.js';
import { IdSchema } from '../shared/id-schema.js';
import { NumberSchema } from '../shared/number-schema.js';

/** Layout is optional, so a module can be written before it has a panel. */
const base = {
  id: IdSchema,
  x: v.optional(NumberSchema),
  y: v.optional(NumberSchema),
  // Held where it is while being designed: it cannot be moved or deleted by hand.
  locked: v.optional(v.boolean()),
  group: v.optional(GroupNameSchema),
};

/** What a part is called and what it does, for whoever reads about the module. */
const about = {
  name: v.optional(v.string()),
  description: v.optional(v.string()),
};

/** What a part that lights shines in; left out, in the light of its module. */
const light = v.optional(v.picklist(colors));

/** What a part's cap is moulded in; left out, as its module's colour and finish have it. */
const cap = v.optional(v.picklist(colors));

/** The shape of a dial, which each finish draws in its own way. */
const dial = v.optional(v.picklist(knobStyles));

/** Knobs and sliders differ only in looks. All their numbers are real units. */
const range = {
  ...base,
  ...about,
  min: NumberSchema,
  max: NumberSchema,
  curve: v.optional(v.picklist(['linear', 'exp', 'square'])),
  default: NumberSchema,
  // How large it is drawn, in panel pixels: a knob across, a slider along.
  size: v.optional(v.pipe(NumberSchema, v.minValue(1))),
  // No longer used: a value always floats by its control. Still accepted, so that
  // a module which says when to print it still opens.
  readout: v.optional(v.picklist(['hover', 'always', 'never'])),
  color: light,
  cap,
  format: v.optional(v.picklist(valueFormats)),
};

/** What can be placed and turned, and is only ever printed on the panel. */
const printed = {
  ...base,
  // Width and height in panel pixels, and how far it is turned in degrees.
  size: v.optional(v.pipe(NumberSchema, v.minValue(1))),
  turn: v.optional(NumberSchema),
  blend: v.optional(v.picklist(blends)),
  // Cut out and stuck on, with a white edge.
  sticker: v.optional(v.boolean()),
};

/**
 * A picture carried inside the module. Only the image itself, never an address,
 * so that opening someone's module asks nothing of any server.
 */
const picture = v.pipe(
  v.string(),
  v.regex(
    /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/,
    'An image is a PNG, JPEG or WebP data URL.',
  ),
);

/**
 * The path of a line, as SVG has it: its commands and numbers, and nothing else,
 * so that it is only ever a shape.
 */
const geometry = v.pipe(
  v.string(),
  v.regex(/^[MmLlHhVvCcSsQqTtAaZz0-9eE.,+\-\s]*$/, 'A line is a path of SVG commands and numbers.'),
);

/** One lamp, or several colours of light behind the same cap. */
const lamp = v.optional(v.union([IdSchema, v.pipe(v.array(IdSchema), v.minLength(1))]));

/**
 * Objects are strict throughout the format: a misspelled field from a person or
 * an agent should fail loudly instead of being dropped.
 */
export const ControlSchema = v.variant('kind', [
  v.strictObject({ kind: v.literal('knob'), ...range, style: dial }),
  v.strictObject({
    kind: v.literal('slider'),
    ...range,
    lamp,
    style: v.optional(v.picklist(sliderStyles)),
  }),
  v.strictObject({
    kind: v.literal('switch'),
    ...base,
    ...about,
    options: v.pipe(v.array(v.string()), v.minLength(2)),
    appearance: v.optional(v.picklist(['toggle', 'slide', 'rocker', 'rotary', 'leds'])),
    // The shape of its dial and how far across it is, while it is a rotary one.
    style: dial,
    size: v.optional(v.pipe(NumberSchema, v.minValue(1))),
    color: light,
    cap,
    // Panel text per option, for when it differs from the value.
    labels: v.optional(v.array(v.string())),
    default: v.optional(v.string()),
  }),
  v.strictObject({
    kind: v.literal('button'),
    ...base,
    ...about,
    lamp,
    mode: v.optional(v.picklist(['momentary', 'toggle'])),
    // A square one is a pad, which lights up while it is down.
    shape: v.optional(v.picklist(['round', 'square'])),
    color: light,
    cap,
    // Across, in panel pixels: left out, 32 for a round one and 24 for a pad.
    size: v.optional(v.pipe(NumberSchema, v.minValue(1))),
    default: v.optional(v.boolean()),
  }),
  v.strictObject({
    kind: v.literal('jack'),
    ...base,
    ...about,
    dir: v.picklist(['in', 'out']),
    // A hint for whoever draws the jack. It does not restrict patching.
    gate: v.optional(v.boolean()),
    // Inputs take this input's signal while unpatched. Outputs feed this output
    // while no outside cable takes their signal.
    normal: v.optional(IdSchema),
    color: light,
    // The nut it is screwed down with.
    style: v.optional(v.picklist(jackStyles)),
  }),
  v.strictObject({
    kind: v.literal('led'),
    ...base,
    // It tells what is picked or which state something is in, not how a signal
    // goes, so it stays lit where performance mode darkens the rest.
    essential: v.optional(v.boolean()),
    // Id of a decal, image or line it shines through from behind, rather than
    // being a lamp of its own.
    behind: v.optional(IdSchema),
    behaviour: v.optional(v.picklist(ledBehaviours)),
    // For a bipolar one: what it shines in below zero.
    negative: v.optional(v.picklist(colors)),
    // Where a gate turns on, as a share of full level.
    threshold: v.optional(v.pipe(NumberSchema, v.minValue(0), v.maxValue(1))),
    color: v.optional(v.picklist(colors)),
    // From square at 0 to round at 100, which it is unless it says.
    rounding: v.optional(v.pipe(NumberSchema, v.minValue(0), v.maxValue(100))),
    // Across, in panel pixels.
    size: v.optional(v.pipe(NumberSchema, v.minValue(1))),
  }),
  // Fills with how strong a signal is.
  v.strictObject({
    kind: v.literal('meter'),
    ...base,
    // As for an LED.
    essential: v.optional(v.boolean()),
    style: v.optional(v.picklist(meterStyles)),
    // Left out, its LEDs take the lamp colour of the module.
    color: v.optional(v.picklist(colors)),
  }),
  // A small screen that shows what is wired to it: the option a switch stands on,
  // or what a node has to show, such as a scope's traces.
  v.strictObject({
    kind: v.literal('display'),
    ...base,
    // Width and height in panel pixels; without a height it is a line of text high.
    size: v.optional(v.pipe(NumberSchema, v.minValue(1))),
    height: v.optional(v.pipe(NumberSchema, v.minValue(1))),
    style: v.optional(v.picklist(displayStyles)),
    color: light,
  }),
  // Printed on the panel and nothing else: no value, and nothing to wire to.
  v.strictObject({
    kind: v.literal('decal'),
    ...printed,
    shape: v.picklist(decalShapes),
    // How tall, where not as tall as its size is wide: a square then is a rectangle.
    height: v.optional(v.pipe(NumberSchema, v.minValue(1))),
    // For the rectangles (square, frame, bar): sharp at 0, which it is unless it
    // says, to as round as its shorter side allows at 100.
    rounding: v.optional(v.pipe(NumberSchema, v.minValue(0), v.maxValue(100))),
    // Left out, it takes the second ink of the module's colour.
    color: v.optional(v.picklist(colors)),
  }),
  v.strictObject({ kind: v.literal('image'), ...printed, source: picture }),
  // A line drawn on the panel from its place, straight or curved.
  v.strictObject({
    kind: v.literal('line'),
    ...base,
    // In panel pixels, from the place of the line.
    d: geometry,
    width: v.optional(v.pipe(NumberSchema, v.minValue(0))),
    dashed: v.optional(v.boolean()),
    // Fine round dots, a little faded.
    dotted: v.optional(v.boolean()),
    filled: v.optional(v.boolean()),
    // Left out, it takes the second ink of the module's colour.
    color: v.optional(v.picklist(colors)),
  }),
  // A socket for the look of it, at its real size: it takes no cable.
  v.strictObject({
    kind: v.literal('socket'),
    ...base,
    type: v.picklist(socketTypes),
    // How far it is turned in degrees.
    turn: v.optional(NumberSchema),
    // What the insulator of an RCA socket is moulded in; the others take no notice.
    color: v.optional(v.picklist(colors)),
  }),
  // Lettering, wherever it is wanted. No control draws a name of its own.
  v.strictObject({
    kind: v.literal('label'),
    ...base,
    text: v.string(),
    // The height of the lettering in panel pixels, and how far it is turned.
    size: v.optional(v.pipe(NumberSchema, v.minValue(1))),
    turn: v.optional(NumberSchema),
    color: v.optional(v.picklist(colors)),
    // Set on a filled plate, as outputs are marked.
    plate: v.optional(v.boolean()),
    // Stuck on rather than printed.
    style: v.optional(v.picklist(labelStyles)),
  }),
]);

export type Control = v.InferOutput<typeof ControlSchema>;
