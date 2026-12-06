# Giving a creator an identity

A creator is a line of modules that reads as one family across a rack. This guide
lists what has to be decided, where each decision lives in the code, and how the
two lines there are did it: Nada Instruments and [Grundton](#grundton).

## What an identity is made of

Decide these before drawing anything. One sentence each is enough.

| Decision            | The question                                        | Nada Instruments                                  |
| ------------------- | --------------------------------------------------- | ------------------------------------------------- |
| Name                | Who made it?                                        | Nada Instruments                                  |
| Character           | What material or object should a panel feel like?   | Porcelain: fine, light, quiet                     |
| Panel and ink       | Background, lettering, plates                       | Warm off-white, near black, dark plates           |
| Hardware            | How do knobs, jacks, buttons and lamps look?        | Fluted black skirts, domed coloured tops          |
| Colour use          | What is coloured, and what never is?                | Only the knobs that matter most, and lamps        |
| Type                | Which face for the header, which for small labels?  | Poiret One, Gill Sans                             |
| Mark                | One small shape that signs a panel                  | A paisley                                         |
| Header and footer   | What is printed where, on every module              | Mark, name, type; a dotted rule; maker at foot    |
| Linework and motif  | What ties controls together or decorates?           | Dotted charcoal lines, one motif per module       |
| Layout grid         | Which rows and columns repeat across the family?    | Jack rows at 280 and 340, outputs on a plate      |
| Module names        | What kind of words?                                 | Plural nature words: Wakes, Drizzle, Chimes       |

Make Klang is parked until it gets an identity of its own. No module carries it
at present.

## Where each decision lives

| Decision            | Where                                                                  | Needs code? |
| ------------------- | ---------------------------------------------------------------------- | ----------- |
| Creator name        | `creator` in the module (workshop: module settings)                    | No          |
| Finish, colour      | `finish` and `color` in the module                                     | No          |
| Header, mark, motif | Labels, decals, lines and images placed on the panel                   | No          |
| A new finish        | `packages/@patchable/ui/src/theme/finishes/`                           | Yes         |
| A new typeface      | `packages/@patchable/ui/src/theme/theme.css`                           | Yes         |
| A new decal shape   | `packages/@patchable/spec/src/look/decal-shapes.ts`                    | Yes         |
| A new colour name   | `packages/@patchable/spec/src/look/colors.ts`, `ui/src/theme/colors.css` | Yes       |

Try as much as you can in the workshop first. Existing finishes are `machined`,
`gilt`, `porcelain` and `moulded`. A custom mark can start as an
`image` or a `line` before it earns a decal shape of its own.

## Adding a finish

This is platform work. Community module PRs use existing finishes and cannot
change the UI. Open an issue first if a new finish or other UI extension is
needed; the proposal and its module receive closer review.

A finish says how a panel and its hardware are drawn. It never moves anything.

1. Add the name to `packages/@patchable/spec/src/look/finishes.ts`.
2. Write `packages/@patchable/ui/src/theme/finishes/<name>.css`.
3. Import it in `packages/@patchable/ui/src/theme/theme.css`.

**Panel tokens.** Set them on `section[data-finish='<name>']`. The `section` matters:
it outweighs the module colour's `[data-color]`, so a finish that sets
`--color-panel` keeps its panel whatever colour is picked. Leave a token unset to
let the module colour decide it. `porcelain` leaves lamps to the colour.

The tokens you will reach for: `--color-panel`, `--color-panel-ink`,
`--color-panel-edge`, `--color-plate`, `--color-plate-ink`, `--color-art` (decals
and lines without a colour), `--color-knob`, `--color-knob-highlight`,
`--color-knob-edge`, `--color-knob-pointer`, `--color-glow`.

**Hardware.** Scope each rule to `[data-finish='<name>']`:

| Part          | Selector                                    |
| ------------- | ------------------------------------------- |
| Knob          | `.knob-dial`, `.knob-pointer`, `.knob-body` |
| Jack nut      | `.jack-socket`; its metal in `theme/metal.css` |
| Button        | `.push`, `.push-cap`                        |
| Slider        | `.slider-track`, `.slider-cap`              |
| Toggle        | `.switch`, `.switch-lever`, `.switch-tip`   |
| Lamp          | `.led-lamp`                                 |
| Mounting hole | `[data-part='hole']`                        |
| Lettering     | `.label`, `[data-part='panel-title']`       |

A knob's `cap` colour arrives as the `--color-knob` tokens. `porcelain` keeps its
skirt in separate variables so that a cap tints only the top.

If the finish keeps its own panel, as `gilt` and `porcelain` do, hide the colour
row in `ui/src/inspector/forms/module-form.component.ts`.

**Keep out of a finish** anything one module wants and another might not. Dotted
lines, button size and screen lettering all started as finish rules and became
options or defaults instead.

## Type

Fonts are bundled, so a shared module looks the same everywhere.

1. Check the licence (the SIL Open Font License is what we use).
2. `npm install -w packages/@patchable/ui @fontsource/<font>`
3. In `theme.css`, import its Latin file and add a `--font-<role>` token.
4. Credit it in `ui/src/theme/CREDITS.md`.

To letter single labels in it, add a **label style**: the name in
`spec/src/look/label-styles.ts` and the rule in `ui/src/label/label.component.css`.
Write the selector as `.label.label[data-style='<name>']`, or a finish's own
`.label` rule wins. `deco` is the example.

Judge faces on a real panel, at real size, next to its hardware. A font that is
lovely in a specimen is often too heavy, too wide or too faint at 9 pixels.

## Marks and motifs

A decal shape is one SVG path inside a square from -50 to 50, with holes cut
even-odd. Add its name to `spec/src/look/decal-shapes.ts` and its path to
`ui/src/decal/decal-paths.ts`. Check it at the size it will be used: detail that
reads at 100 pixels turns into a blob at 12.

Motifs are mostly `line` controls: a `d` path, a `width`, and `dashed` or `dotted`.
Lines and decals are printed behind everything else, so check they do not run
through lettering.

## Panel geometry

| Thing           | Panel pixels                                           |
| --------------- | ------------------------------------------------------ |
| Width           | 15 per HP                                              |
| Height          | 380 (1U: 117)                                          |
| Mounting holes  | 12 × 8, 4 in from each corner                          |
| Header, footer  | Between the holes: nothing else can go there           |
| Default sizes   | Knob 44, LED 10, label 9 (`ui/src/layout/control-sizes.ts`) |

Positions are the centre of a part. Labels are centred too, so to set two beside
each other, measure both and work out each centre.

## The Nada header and grid

For a panel `w` wide, centred at `w / 2`:

| Part        | Settings                                                              |
| ----------- | --------------------------------------------------------------------- |
| Name        | label, `deco`, size 15, `y: 10`                                       |
| Type        | label, `deco`, size 9, `y: 12`, so both sit on one baseline           |
| Mark        | `paisley` decal, size 12, `turn: -12`, `y: 10`, left of the name      |
| Rule        | dotted line, `x: 1.5`, `y: 20`, `d: 'M 0 0 L <w - 3> 0'`, width 1.4   |
| Maker       | label, `deco`, size 9, `y: 372`                                       |
| Jack rows   | `y: 280` for inputs, `y: 340` for the bottom row                      |
| Output plate| `square` decal in `coal`, rounded, behind the output jacks            |

Dotted lines repeat every 3 pixels, which divides every panel width. A rule that
starts and ends 1.5 in from the edges therefore carries on into the module beside
it. Pebbles needs three jack rows and departs from the grid, which is fine when a
module has no room to keep it.

The source is the clearest reference: `packages/@patchable/modules/src/nada-instruments/`,
files `wakes.ts`, `drizzle.ts`, `weaves.ts`, `chimes.ts` and `pebbles.ts`.

Sliph adds a dual morphing filter in 18 HP. Rose and teal frequency knobs identify
its two cores; dotted paired waves sit between the controls. Both cores have
drive, a clipping-to-folding character control, a continuously variable filter
mode and cutoff/resonance attenuverters. Routing and Shift sit between them;
the three output jacks share a dark plate. Its editable board lives in
`modules/src/nada-instruments/sliph/`.

## Grundton

The base line: about fifteen plain modules to learn and build a patch on. The name
is German for the fundamental tone.

| Decision          | Grundton                                                     |
| ----------------- | ------------------------------------------------------------ |
| Character         | Machined metal: dark, sturdy, plain to read                  |
| Panel and ink     | `graphite` with pale ink, a `chalk` header and plates        |
| Hardware          | The `machined` finish, with `chalk` caps                     |
| Colour use        | Graphite and white only; lamps in `chalk`                    |
| Type              | The finish's own lettering, no face of its own               |
| Mark              | The overtones themselves, lit from behind                    |
| Header and footer | Name on the white header, overtones below; maker at the foot |
| Linework          | The fundamental and its second and third harmonic; one rule  |
| Layout grid       | Jack rows at 284 and 332, outputs on plates                  |
| Module names      | Grundton and a plain word, titled by the word: Grundton Out  |

Left alone, `graphite` has black caps and a second ink too dark to see on it. So
pick `chalk` on each knob, switch, button, lamp, output plate and printed shape.

Every panel holds exactly one period of the fundamental, so a wider module has a
longer wave, and the lines carry on into the module beside it.

### Blank panels

[`grundton/`](grundton) has a blank panel for 6, 8, 10 and 12 HP. Import one in the
workshop, name it and add the parts. The header, linework, lamps and maker are
locked.

The overtones are a single filled line, so that both lamps can be behind them. With
lamps behind it, a shape is faint until they light: wire them to what the module
should show.

For a panel `w` wide:

| Part        | Settings                                                    |
| ----------- | ----------------------------------------------------------- |
| Header      | `square` decal, `chalk`, `size: w`, `height: 30`, `y: 15`   |
| Name        | label, size 12, `graphite`, `y: 17`                         |
| Overtones   | one filled `chalk` line, width 0, around `y: 56`            |
| Lamps       | two `chalk` LEDs behind it at `w / 4` and `3w / 4`, `w / 6` |
| Rule        | `chalk` line across at `y: 250`, width 0.75                 |
| Jacks       | `y: 284` and `y: 332`, labels of size 8 at 22 below         |
| Maker       | label, size 7, `y: 370`                                     |

The overtones are outlines of three waves: one across `w`, 13 high and 3 thick; two,
8 high and 1.5 thick; and three, 5 high and 0.75 thick. For another width, draw
them anew.

Knobs sit between the overtones and the rule: a main one around `y: 106`, small
ones around `y: 188`. A volume knob has `square` travel and starts at 0.2.

### The modules

In so far: Grundton Out, Amp, Oscillator, Filter, Envelope, Mixer, LFO, Power,
Clock, Noise, Attenuverter, Sequencer, Delay, Reverb, Scope, Sampler and
Drum, which took the places of MK LOUD, MK VLT, MK SND, MK FLTR, Envelope, MK MIX,
MK LFO, MK PWR, MK CLK, MK NOISE, MK ATT, MK SEQ, MK DELAY, MK VERB,
MK SCOPE, MK SAMPLE and MK DRUM. Their sources are in `modules/src/grundton/`. The Filter
can sing by itself and be pinged, and the Envelope can bounce: both are firmware,
to be read in the workshop.

Grundton Logic combines two gates into AND/NAND, OR/NOR and XOR/XNOR at once.
It uses a plain 4 HP panel without lamps. Three rows of output pairs sit above the
rule at 250, with the inputs at 278 and their names at 301, matching the Amp.
An input is high only above 0.5; unpatched inputs are low and outputs are 0 or 1.
With B unpatched, OR and XOR pass A through; NOR and XNOR invert it.

Grundton Comparator uses the same plain 4 HP panel without lamps. Its Threshold
knob runs from -1 to +1, displayed as a number in signal units. CV adds to it
without clamping, so the effective threshold can exceed that range. In and CV
are zero when unpatched. Gate is 1 strictly above the effective threshold and 0
at or below it; Inverse is its complement. With the default threshold of zero,
an unpatched signal starts low. A negative threshold makes that zero signal high.
The comparison is per sample in module firmware, with no stored gate state, so
powering on compares the current inputs again. Adjustable hysteresis is deferred.
Gate and Inverse sit above the rule; the inputs and their names share Logic's row.

Grundton Burst keeps the plain 4 HP panel: Count and Rate above Width and a square
Hit pad, Pulse and Active above the rule, Trigger/Reset at 278, and Count/Rate CV
at 331. It turns one trigger into 1–16 pulses; Count 1 is a single pulse.
[Its timing contract](grundton/burst.md) defines retriggering, reset, sampled
settings, pulse separation and what is restored with a patch.

Most Grundton modules are to stay basic: one job and few knobs.

Besides them there are blank panels of 4, 6 and 8 HP, printed plain, which take no
power.

A panel of 4 HP has its screws in the middle, so the name sits a little lower and
no maker is printed.

A panel too busy for the rule at 250 has not been designed. Grundton has no 1U
panels: that height is a line of its own.

## 1U

The line for the utility rows, kept as simple as a panel can be.

| Decision          | 1U                                                           |
| ----------------- | ------------------------------------------------------------ |
| Character         | Plain white metal, quick to read                             |
| Panel and ink     | `chalk` with near black ink                                  |
| Hardware          | The `machined` finish, with black caps                       |
| Colour use        | None but lamps                                               |
| Type              | The finish's own lettering                                   |
| Mark              | None                                                         |
| Header and footer | The panel's own title at the top; no maker, for lack of room |
| Linework          | None: only a shaded plate under the outputs                  |
| Layout grid       | Rows at 42 and 80, names at 102                              |
| Module names      | 1U and a short word: 1U ATT. Sequencer 8x keeps its own      |

The plate and the jacks with their names come from `modules/src/one-u/`.

## TNY

The smallest line: one job in 2 HP.

| Decision          | TNY                                                          |
| ----------------- | ------------------------------------------------------------ |
| Character         | A sliver of brushed aluminium                                |
| Panel and ink     | `aluminium` with near black ink                              |
| Hardware          | The `machined` finish, with `coal` caps and small knobs      |
| Colour use        | None but lamps                                               |
| Type              | The finish's own lettering                                   |
| Mark              | The maker's name, pale on a `coal` strip across the top      |
| Header and footer | The strip, the module's short name and a rule; no footer     |
| Linework          | The one rule under the name                                  |
| Layout grid       | One column; strip at 27, name at 48, rule at 62              |
| Module names      | TNY and a short word: TNY MULT                               |

A panel is 30 wide, so everything sits at `x: 15`. Jacks have their names 22 below
them, outputs on plates, and the last output sits around `y: 322`. Knobs are 18 to
20 across. What does not fit beside a control is printed under it, and a choice
among many is a small rotary switch with lamps rather than a list.

The strip, the name, the rule and the jacks come from
`modules/src/tny/tny-panel.ts`.

## Organic Ambiance

Slow, living modulation and sequencing, after the look of Instruō's panels: Swell,
Split and March.

| Decision          | Organic Ambiance                                              |
| ----------------- | ------------------------------------------------------------- |
| Character         | A moulded black plate with a picture drawn in gold          |
| Panel and ink     | The `gilt` finish, which keeps its panel black                 |
| Hardware          | Gold jacks and white topped black knobs, as the finish has them |
| Colour use        | Gold and black; colour only comes as light behind the picture |
| Type              | The finish's thin geometric letters, in lower case            |
| Mark              | One connected shape, lit from behind: a wave, a tree, a snake  |
| Header and footer | The module's name alone, in lower case; no footer             |
| Linework          | Thin gold lines: a ring round what is played, the picture below |
| Layout grid       | Controls in the upper half, the picture in the lower          |
| Module names      | One word for something that moves in nature: Swell            |

The picture is a filled `line` with LEDs whose `behind` names it, so that what the
module does is seen moving through it. It is one shape, organic or geometric, that
runs off the panel: never several pieces, and nothing cute. Swell lights a steady
deep with one lamp and its four phases with others. Split is a tree, its jacks in a V
under the branches, in leaf, whose left side lights as a note sounds and right side as
one is passed over. March is a snake of eight hexagons, halved at both ends, that
lights as each of its two rows of eight plays. The sources are in
`modules/src/organic-ambiance`.

## Opus Machima

Opus Machima's first module is [Iter Retis](opus-machima/iter-retis.md): machined
aluminium, black caps, angular black ink around upright monospaced lettering,
and colour reserved for its four channels. The `mono` label style uses bundled IBM Plex Mono.
Its source is in `modules/src/opus-machima/`.

Cinis-Acris follows it with three cascaded hard-clipping gain stages in 6 HP.
Its staggered knobs on the right and outputs on the left follow an irregular black
zigzag, with tapered ends and shared stage labels in IBM Plex Mono. Each stage has
its own output; patching one leaves the cascade connected. A bypass beside the
input copies the dry signal without gain or clipping. Drive I, II and III span
0.1–10, 0.1–20 and 0.1–40 times gain, each starting at 2. Lamps opposite the knobs
are green, amber and red respectively. Fed directly from each shaper's output,
they show that stage's signal level.

## Sheepy Tunes

Black moulded panels with chalk drawings, red controls, handwritten labels and
sheep tucked between the parts. BÄÄÄH and the BÄÄÄM drums establish the family.

BÄÄÄTH is its 8 HP ADSR. Four red faders sit above four sheep that light for
Attack, Decay, Sustain and Release. The matching stage gates and CV inputs stay
in the same columns. Gate, Breathe and Envelope sit across the top; Mode and
Curve sit below the faders. The panel and segmented envelope implementation are
original Patchable work, inspired by Befaco VC ADSR's functions.

## Kirie

Simple modules with the feel of rich analogue ones, after Japanese woodcuts and cut
paper. In so far: Ensō (a low pass gate), Nami (an LFO, a wave curling over the sun),
Matsu (a clock, a pine before the sun), Kodama (a delay, a mountain and its echoes),
Take (a dual VCA, a bamboo cane before the moon), Tsuki (an envelope, a moon over water)
and Tsuru (an oscillator, a crane crossing the sun).

| Decision          | Kirie                                                             |
| ----------------- | ----------------------------------------------------------------- |
| Character         | A print: bold, clean, one picture to a panel                      |
| Panel and ink     | `chalk` with `coal` ink                                           |
| Hardware          | The `moulded` finish, caps in `coal` and `vermilion`              |
| Colour use | White, black and vermilion only; jacks stand in a black ground, outputs on a vermilion plate |
| Type              | Mincho (`mincho`) for name, kana and seal; Jost capitals (`poster`) elsewhere |
| Mark | A vermilion seal with one character; seals and plates have soft corners |
| Header and footer | Name and type flush left, kana down the right over the seal; maker at the foot |
| Linework | A vermilion sun or moon on every panel; filled brush strokes and carved shapes, running off it |
| Layout grid | Picture above; knobs or faders over the ground; jacks in two or three rows 40 apart, the last at 332 or 333 |
| Module names      | The Japanese word for what is pictured: Ensō, a circle            |

The shared parts of the panels are in `modules/src/kirie/panel/`, and the brush
strokes in `modules/src/kirie/brush/`. Labels are placed by hand.

## A suggested order

1. Fill in the table at the top.
2. Pick one module as the pilot: a small one with a few kinds of control.
3. Draw it in the workshop with existing pieces. Note what you cannot do.
4. Add only those missing pieces: finish, face, shape.
5. Refine the pilot until you would not change it.
6. Put a second, very different module beside it. What breaks is what was not yet
   a rule. Write the rules down here.
7. Convert the rest.

## Putting a module into the app

1. Put each module in `modules/src/<creator>/<module>/`, export it from
   `modules/src/index.ts` and list it in `standard-modules.ts`. Give it a stable
   `id` of `Creator:Module Name`, a name without the creator, and set `creator`,
   `category` (one of `moduleCategories` in the spec) and `tags` for discovery.
2. Give its parts names and descriptions with `withParts`.
3. Everything listed there is checked to build. Add a test of its own in
   `modules/test/` for what it does.
4. `npm run check`.
5. Look at it on the Modules page, and in a rack beside its siblings, powered and
   not.

Keep the module's ID stable when changing its display name: saved racks and patches
use the ID to find it.

## Things that bit us

- CSS filters (glows, shadows through `filter`) make a full rack slow. Use box
  shadows and gradients.
- A finish rule on `section[data-finish]` beats module colour tokens; a rule on
  `[data-finish] .label` beats a label style written with one class.
- Screens keep the rack font in every finish, on purpose.
- A round button is 32 across and a square pad 24. Set `size` to match them.
- Colours belong in theme tokens and finishes, never in a component.
- Where a design follows real hardware, take its behaviour from the maker's
  manual, and keep names and artwork your own.
