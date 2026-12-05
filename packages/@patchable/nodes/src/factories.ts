// Entry point that needs Web Audio.
export type { InputBinding } from './instance/input-binding.factory.js';
export type { NodeFactory, NodeInstance, Params } from './instance/node-instance.factory.js';
export { recordOutput } from './destination/record-output.js';
export { setOutputLevel } from './destination/set-output-level.js';
export { factories } from './registry.factory.js';
export { setGamepadSource } from './gamepad/gamepad-source-of.js';
export type { GamepadSource, Pad } from './gamepad/gamepad-source.js';
export { setMidiSource } from './midi/midi-source-of.js';
export type { MidiSource } from './midi/midi-source.js';
export { setSampleStore } from './sample/sample-store-of.js';
export type { Sample, SampleStore } from './sample/sample-store.js';
