/**
 * - `sig`: audio-rate signal, audio or CV. A gate is a `sig` carrying 0 or 1.
 * - `param`: an automatable number. Only ever a target.
 * - `value`: a plain number set from JavaScript.
 * - `enum`: one of a fixed set of strings.
 * - `view`: something to show, which a display draws. It is no signal.
 */
export type PortType = 'sig' | 'param' | 'value' | 'enum' | 'view';
