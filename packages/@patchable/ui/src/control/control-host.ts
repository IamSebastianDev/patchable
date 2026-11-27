import type { Grain, WritableGrain } from '@grainular/grains';
import type { Fragment } from '@grainular/nord';
import type { ControlModel } from '@patchable/editor';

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
  /** How a jack looks while a cable is in the hand, and what pressing it does. */
  readonly jack: (control: ModelBy['jack']) => {
    readonly state: Grain<string>;
    readonly behaviour: Fragment;
  };
};
