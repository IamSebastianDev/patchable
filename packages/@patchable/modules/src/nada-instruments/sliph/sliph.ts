import type { ModuleSpec } from '@patchable/spec';
import { sliphBoard } from './sliph-board.js';
import { sliphControls } from './sliph-controls.js';
import { sliphPanel } from './sliph-panel.js';

/** The public face of the shared dual-filter board. */
export const sliph: ModuleSpec = {
  id: 'Nada Instruments:Sliph',
  name: 'Sliph',
  creator: 'Nada Instruments',
  description:
    'Two morphing filters with clipping, wavefolding and voltage-controlled single, parallel or series routing. Inspired by Blades.',
  category: 'Filters',
  tags: [
    'vcf',
    'filter',
    'dual',
    'multimode',
    'wavefolder',
    'drive',
    'low pass',
    'band pass',
    'high pass',
  ],
  hp: 18,
  label: '',
  color: 'chalk',
  finish: 'porcelain',
  manual: `## First patch

Patch a sound into **In 1** and take **Main** to your output. Start with **Routing** at noon: both filters process the same input in parallel. Turn either **Frequency** knob and raise its **Resonance**.

## Shape each filter

**Mode** moves continuously from low-pass, through band-pass at noon, to high-pass. **Mode CV** adds directly to it; one signal unit covers the whole range.

**Drive** sets input gain. The small **soft–fold** control moves from soft clipping to two-stage wavefolding. Try folding a sine, then filtering the extra harmonics. **Drive CV** replaces an internal bias of 0.2; negative CV can close the input. With no CV, Drive starts near unity at 0.4 and retains some gain at minimum.

**Frequency CV** and **Resonance CV** have bipolar amount controls. Frequency CV reaches five octaves per signal unit at full amount; **V/Oct** always moves one octave per unit. Mode and resonance are held within their panel ranges. Inputs accept audio or CV, including audio-rate modulation.

## Slip between signal paths

- **Routing left:** Main carries filter 1.
- **Routing noon:** Main blends the two filters in parallel.
- **Routing right:** filter 1 feeds filter 2, and Main carries filter 2.

Between noon and fully right, filter 2's input gradually changes from the dry input to filter 1's output. **Routing CV** moves both this connection and the Main blend through its attenuverter.

Patching **In 2** replaces the internal feed to filter 2. Routing then crossfades the two independent filters. **Out 1** and **Out 2** remain available at every setting; use them as a pair for stereo processing.

## Coupled cutoffs

Press **Shift** to make filter 2 follow filter 1's modulated cutoff. Frequency 2 then selects a relative interval: noon is unison, left is lower and right is higher. Its own V/Oct and Frequency CV still add independently. Turn Shift off for independent cutoffs.

Raise Resonance near the top to make either filter sing without an input. Mode then changes the oscillator's phase; try audio-rate Mode CV for metallic sounds.

## About this instrument

An original DSP approximation inspired by [Mutable Instruments Blades](https://pichenettes.github.io/mutable-instruments-documentation/modules/blades/manual/), designed by Émilie Gillet. The filters and drive stages run four times per audio sample. The analogue transfer curves, voltage calibration and ultrasonic range are not circuit-modelled; the sound has not been matched by ear against the hardware. Signal and CV ranges follow Patchable's conventions.`,
  controls: [...sliphPanel, ...sliphControls],
  ...sliphBoard,
};
