import type { Grain } from '@grainular/grains';
import type { Cable, CaseSize, CaseStyle, Color, Place, ScrewHead } from '@patchable/spec';
import type { History } from '../sidebar/history-buttons.component.js';
import type { ModuleChoice } from './module-choice.js';
import type { PlayedRack } from './played-rack.js';
import type { KnobMappings } from './midi/knob-mappings.js';

/** A rack that can also be built up, rearranged and gone back in. */
export type EditedRack = PlayedRack &
  History & {
    /** With a place, where in the case it is wanted. */
    readonly add: (choice: ModuleChoice & { readonly at?: Place }) => void;
    readonly remove: (id: string) => void;
    readonly move: (id: string, place: Place) => void;
    readonly duplicate: (id: string) => void;
    /** Puts the knobs of a module, or of all, back to their defaults. */
    readonly reset: (id?: string) => void;
    /** Recalls a personal preset as one undoable change. */
    readonly recallPreset: (id: string, values: Readonly<Record<string, number>>) => void;
    /** Pulls every cable. */
    readonly unpatch: () => void;
    /** The rack refuses to get smaller than what is in it. */
    readonly resize: (size: CaseSize) => void;
    /** Makes a row one for 1U modules, or for full ones, taking out what is in it. */
    readonly setRowUtility: (row: number, utility: boolean) => void;
    readonly setScrews: (head: ScrewHead) => void;
    readonly setCaseStyle: (style: CaseStyle) => void;
    readonly setCableColor: (color: Color) => void;
    readonly setCableOpacity: (opacity: number) => void;
    readonly recolor: (cable: Cable, color: Color) => void;
    /** Gives one cable an opacity of its own, or none. */
    readonly dim: (cable: Cable, opacity?: number) => void;
    /** Whether modules are plugged into the supply as they come. */
    readonly autowire: Grain<boolean>;
    readonly setAutowire: (on: boolean) => void;
    readonly connectPower: (module: string, supply: string, header: number) => void;
    readonly disconnectPower: (module: string) => void;
    /** Where there is MIDI to follow. */
    readonly midi?: KnobMappings | undefined;
    /** One switch for every supply. */
    readonly toggleAll: () => void;
  };
