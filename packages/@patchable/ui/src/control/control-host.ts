import type { View } from '@patchable/spec';
import type { Grain, WritableGrain } from '@grainular/grains';
import type { Fragment } from '@grainular/nord';
import type { ControlModel } from '@patchable/editor';
import type { ButtonHandling } from '../button/button-handling.js';
import type { MeterReading } from '../meter/meter-reading.js';
import type { Lamp } from './lamp.js';
import type { StencilModel } from '../stencil/is-stencil.js';
import type { Stencil } from '../stencil/stencil.js';

type Kind = ControlModel['kind'];

/** The model of each kind of control. */
export type ModelBy = { [K in Kind]: Extract<ControlModel, { kind: K }> };

/**
 * What a control cannot know by itself, and depends on where its panel is: in a
 * rack it plays and can be patched, in the workshop it is only being designed.
 */
export type ControlHost = {
  /** Which module the jacks belong to, for whoever drops a cable on one. */
  readonly module: string;
  /** What a knob or slider turns. */
  readonly value: (control: ModelBy['knob' | 'slider']) => WritableGrain<number>;
  /** How lit an LED is, from 0 to 1. */
  readonly glow: (control: ModelBy['led']) => Grain<number>;
  /** Where a switch stands, from 0 to 1, and what pressing it does. */
  readonly toggle: (control: ModelBy['switch']) => {
    readonly throwAt: Grain<number>;
    readonly onPress: () => void;
    readonly select: (index: number) => void;
  };
  /** Whether a button is down, and what pushing and letting go do. */
  readonly push: (control: ModelBy['button']) => ButtonHandling;
  /** What a display shows. */
  readonly view: (control: ModelBy['display']) => Grain<View | undefined>;
  /** Takes what was picked on the menu of a display, where there is anyone to. */
  readonly choose?: (control: ModelBy['display'], item: string, value: string) => void;
  /** Takes a file offered on the menu of a display, where there is anyone to. */
  readonly offer?: (control: ModelBy['display'], item: string, file: File) => void;
  /** The LED that shines from inside a button or slider, where one does. */
  readonly lamp?: (control: ModelBy['button' | 'slider']) => Lamp | undefined;
  /** Whether an LED shines from inside another part, and is not drawn by itself. */
  readonly inside?: (control: ModelBy['led']) => boolean;
  /** What shines through a decal, image or line from behind. */
  readonly stencil?: (control: StencilModel) => Stencil;
  /** What a meter shows. */
  readonly meter: (control: ModelBy['meter']) => MeterReading;
  /** How a jack looks while a cable is in the hand, and what pressing it does. */
  readonly jack: (control: ModelBy['jack']) => {
    readonly state: Grain<string>;
    readonly patched: Grain<boolean>;
    readonly behaviour: Fragment;
    /** What floats by it while pointed at. */
    readonly tip?: Grain<string>;
    /** What a probe hears there, shown with that. */
    readonly probe?: Fragment;
  };
};
