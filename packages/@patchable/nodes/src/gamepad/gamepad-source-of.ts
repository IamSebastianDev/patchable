import type { GamepadSource } from './gamepad-source.js';

const sources = new WeakMap<BaseAudioContext, GamepadSource>();

/** Says where the gamepad nodes of a context listen. Set before they are made. */
export const setGamepadSource = (context: BaseAudioContext, source: GamepadSource) =>
  void sources.set(context, source);

export const gamepadSourceOf = (context: BaseAudioContext) => sources.get(context);
