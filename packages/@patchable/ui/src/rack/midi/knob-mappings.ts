import type { Grain } from '@grainular/grains';

/** What it takes to have knobs follow MIDI controls. */
export type KnobMappings = {
  /** Gives a knob the next control that is moved, until cancelled. */
  readonly learn: (
    module: string,
    control: string,
  ) => {
    readonly learned: Promise<void>;
    /** Whether the MIDI devices are not given. */
    readonly refused: Grain<boolean>;
    readonly cancel: () => void;
  };
  readonly forget: (module: string, control: string) => void;
  readonly connected: (device: string) => boolean;
};
