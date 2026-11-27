/**
 * - `sig`: audio-rate signal, audio or CV. A gate is a `sig` carrying 0 or 1.
 * - `param`: an automatable number. Only ever a target.
 * - `value`: a plain number set from JavaScript.
 * - `enum`: one of a fixed set of strings.
 */
export type PortType = 'sig' | 'param' | 'value' | 'enum';

const CONNECTIONS: Record<PortType, readonly PortType[]> = {
  sig: ['sig', 'param'],
  param: [],
  value: ['param', 'value'],
  enum: ['enum'],
};

/** Whether a source of type `from` may drive a target of type `to`. */
export function canConnect(from: PortType, to: PortType): boolean {
  return CONNECTIONS[from].includes(to);
}
