# @patchable/studio

## 0.10.0

### Minor Changes

- bcff774: Sway shakes the controller: every button pressed is a thump, and R2 is felt as it is pulled. The gamepad node gains `strong` and `weak` inputs, which shake the motors of the controller as loud as the signals are.
- c80a70d: File modules under one shared list of categories (Sources, Drums, Sequencers, Clocks, Controllers, Modulation, Filters, Amplifiers, Mixers, Effects and Utilities) and sort every built-in module into it, so amplifiers, mixers and controllers no longer hide under Utility. Choose a module's category from a select in the workshop; a module file with another category is now refused.

### Patch Changes

- 590031b: Restore the module count above the website's catalog grid: "48 modules", or "6 of 48" while filters hide some. Closes #66.

## 0.9.0

### Minor Changes

- 61cc97a: Add Kirie, a new line after Japanese woodcuts, with Ensō, a low pass gate that opens and brightens together and rings like wood when struck, Nami, an LFO that morphs from sine to square, Matsu, a clock with swing, Kodama, a warm tape-like delay, Take, a dual VCA, Tsuki, an ADSR envelope, and Tsuru, an oscillator. The Workshop gains an LFO node, and its sequencer node gains swing and a doubled gate.
- 8e178a0: Add Sheepy Tunes BÄÄÄTH, a voltage-controlled ADSR with four stage-gate outputs, curve control, and Gate/Trigger modes. Its four sheep light as the envelope moves through its stages.
- 7618380: Add Nada Instruments Sliph, a dual morphing filter with soft clipping, wavefolding, coupled cutoffs and voltage-controlled single, parallel and series routing.

### Patch Changes

- 69b9106: Searching modules is quicker: panels that still match are no longer redrawn on every keystroke.

## 0.8.0

### Minor Changes

- 456da32: Frame patches in photo mode with the camera button or C. The
  interface and hover overlays disappear while pan, zoom and fit remain available;
  press C again to show the interface.
- 8ab7c69: Add miniature slide switches and normalled output chains for mixing modules. Output LEDs and meters can monitor the final mixed signal.
  
  Allow chained input normals for passive multiples whose groups split when patched.
- 2ca58d7: Play the rack with a game controller. On Sway, by Organic Ambiance, the sticks
  push a body of light, eight buttons play a scale picked on the panel, and the
  shoulders and triggers shape the notes. A new Gamepad node gives every stick,
  trigger and button to modules of your own.
- 487708b: Turn knobs from a MIDI controller. Right-click a knob, choose **Map to CC…** and
  move a control on your device. Mappings are saved with the patch.
- 352a4b3: Group parts and nodes in the Workshop. ⌘G groups what is chosen and ⇧⌘G ungroups
  it; a group is picked, moved, copied, locked and restacked as one. Layers shows
  groups you can fold, name in Properties, and drag parts into and out of, and now
  lists everything on the panel together. Each layer can be hidden while you work,
  and each part deleted. Groups are saved with the module, which
  earlier versions of Patchable will not open.

## 0.7.0

### Minor Changes

- 96bde98: Unify module catalog search and filters across Studio and the website. Keep the toolbar compact with a Filters popover, an active-filter count, and a from/to HP range slider alongside creator, category and height filters. Switch between small and large tiles with the tile-size selector.
- dd273ef: Add personal module presets for knobs, sliders, switches and latching buttons, with local saving and undoable recall.

## 0.6.1

### Patch Changes

- 07fcbf1: Keep the patch browser at its maximum available height, with independently scrolling patch and module lists and stable space for status messages.

## 0.6.0

### Minor Changes

- 79d2f97: Replace Grundton Stereo Mixer with Rocket to the Moon's Mixr x 2, using its new panel and working channel mute buttons. Panning now reaches both sides with a centered default. Replace saved references to Grundton:Stereo Mixer with Rocket to the Moon:Mixr x 2.
- cd1260d: Add separate settings to disable tooltips and hover overlays, remembered in this browser.
- da83b8a: Control rack power with media play/pause, play, pause and stop keys while Patchable has focus.
- 098e8bc: Browse local and community patches in searchable tables with favorites, module dependencies and explicit module downloads. Opening a community patch keeps a local copy. Missing modules can be explicitly added to the browser library without connecting a folder.
- 530d45d: Add Organic Ambiance's gilt Blank 2Hp panel to fill a 2 HP gap in the rack.

### Patch Changes

- bda7d8a: Shrink the rack sidebar on small screens when all groups in its visible section are collapsed, returning the space to the canvas.

## 0.5.0

### Minor Changes

- a9d5d8d: Add Nada Instruments Dewdrops, a Beads-inspired stereo texture instrument with reversible grains, attenurandomizers, clocked and gated seeding, four recording qualities, freeze, delay and reverb. Its 14 HP panel follows Beads’ control layout, with Seed hold gestures and separate lamps and symbols in the coloured mix-control wells.

### Patch Changes

- 03325d8: Add quick references with patching ideas for the built-in modules and MICRO.
- bb465e6: Show creator-written Markdown and control details in module quick references and on module pages.
- ff3d011: Delay control hints until the pointer settles, and dismiss knob hints after turning and moving away.
- fd83cb7: Make module references easier to read and open them from the module browser.

## 0.4.0

### Minor Changes

- 5ab7c21: Add Halos, an 18 HP stereo reverb with four spaces, filtered shimmer, Freeze/Clear, and explicit self-patching.

### Patch Changes

- 87ef48e: Show names and descriptions when hovering or focusing knobs and buttons in the rack.
- d9dcc40: Show module names with their creators and give built-in modules stable identities. Older patches open without their built-in modules.

## 0.3.0

### Minor Changes

- 6facd52: Added Cinis-Acris by Opus Machima to the built-in library, a 6 HP distortion module with three cascaded
  hard-clipping gain stages, independent stage outputs, dry bypass and exponential drive controls.
  Its machined aluminium panel uses staggered black knobs and outputs along a bold
  angular signal path with shared stage labels in IBM Plex Mono. Green, amber and red
  lamps indicate the output levels of the first, second and third stages.
- 7416028: Added Sol and Nox, a twin oscillator with ramp, pulse and sub, chorus, PWM, FM and hard sync,
  adapted from the open source Castor & Pollux by Winterbloom.
- 8be4661: Added Iter Retis by Opus Machima, a four-channel matrix sequencer with sixteen
  illuminated pads, staged pitch editing, CV and gate per channel, manual stepping,
  and beat and loop outputs in 10 HP. Added multicolour control lamps, a sage theme
  colour and IBM Plex Mono panel lettering.
- d3245ac: Add TNY FDR, a 2 HP fader for attenuating one audio or CV signal.

## 0.2.0

### Minor Changes

- 60aaf74: Add Grundton Burst: turn one trigger into a single pulse or a rhythmic fill, with pulse count, rate, width, reset and count/rate CV control.

## 0.1.0

### Minor Changes

- 01ad782: Add Grundton Logic, a 4 HP utility with two gate inputs and simultaneous AND/NAND, OR/NOR, and XOR/XNOR outputs. Find it in the module catalog and open it in the Workshop to combine gates and create rhythmic patterns.
- b18d1f8: Add Grundton Comparator, a compact utility that turns CV or audio above an adjustable threshold into a gate and its inverse. Threshold CV adds to the knob setting for changing pulse widths and rhythmic patterns.
- c28c627: Introduce versioned Patchable releases, with Studio and the documentation site shipped together. Collect changes into a Release PR and deploy the checked release commit to Cloudflare when maintainers merge it.
