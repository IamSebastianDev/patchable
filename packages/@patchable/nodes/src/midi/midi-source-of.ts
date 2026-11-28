import type { MidiSource } from './midi-source.js';

const sources = new WeakMap<BaseAudioContext, MidiSource>();

/** Says where the MIDI nodes of a context listen. Set before they are made. */
export const setMidiSource = (context: BaseAudioContext, source: MidiSource) =>
  void sources.set(context, source);

export const midiSourceOf = (context: BaseAudioContext) => sources.get(context);
