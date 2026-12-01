# Iter Retis

Opus Machima's four-channel, sixteen-step matrix sequencer. Every channel runs
together, in row order from pad 1 at the upper left to pad 16 at the lower right.
Channel chooses which sequence the pads show and edit; it never mutes the others.

The compact 10 HP panel is machined aluminium with black caps and angular black
ink around the control captions and jacks. IBM Plex Mono, bundled under the SIL Open Font License, supplies
the upright monospaced lettering. Channel I is warm white, II amber, III sage and IV blue-grey.
Enabled pads glow dimly, the playing step brightly, and the pad being edited
has a steady highlight. The lamps use the rack's usual fading behaviour. The
sixteen square pads are packed in a grid without numbers or labels.
Step, Channel, Select and Tune sit above them. Gates and pitch CV occupy their
own four-jack rows below; Reset, Clock, Beat and Loop share the bottom row.
There is no screen or separate channel indicator.

## Playing

- Clock advances all four channels on each rising edge. Gates follow the incoming
  pulse width, with no internal clock or fallback when an external clock stops.
- Step advances once and gives a 10 ms pulse while Clock is unpatched. With a
  cable in Clock, Step does nothing, even when that cable carries silence.
- Reset returns the transport to before the beginning and closes the gates.
  The next pulse plays step 1. Reset wins if it rises with a clock pulse.
- Beat pulses on steps 1, 5, 9 and 13. Loop pulses on step 1, including the first
  pulse after starting or resetting. Both follow the clock or manual pulse width.
- Each channel has its own pitch CV and gate output. Pitch is 1 per octave, with
  zero at C4. A disabled step gives no gate and holds the last played pitch.

The four channels start with steps 1, 5, 9 and 13 enabled, at C4, G4, C5 and G5.
There is no automatic advance before a clock pulse or a press of Step.

## Editing

Normally, a pad toggles that step on the chosen channel. Press Select to begin a
draft: the original pitches keep playing, and a pad now selects a note without
changing whether its step is enabled. Tune spans C4–C8 in semitones, showing note
names in its floating readout while tuning. A turn writes the note shown; choosing
a pad or channel alone leaves its stored pitch untouched. Selection can move
between all four channels during one edit session.

Press Select again to apply all four channels' drafts together. There is no
cancel action. An already sounding note is held; the new notes are used when
their steps next play, without an extra gate at commit. Notes and enabled steps
are saved with the rack. A pending draft is saved too, and remains pending when
the rack reopens in Select. Playback position restarts when powered on.

## Construction

The module is composed from existing nodes: one firmware transport, a chooser,
four firmware channels, four-bit pad rows, and lamp decoders. No module-specific
UI component is required. Multiple ordinary LED references can share a button's
`lamp`; the brightest determines its colour, so every channel keeps its own
signal-driven lamps. This option also works for slider lamps.
