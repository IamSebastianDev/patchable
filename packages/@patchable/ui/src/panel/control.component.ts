import { controlComponents, type ControlProps } from './control-components.js';

type Kind = ControlProps['control']['kind'];

/** Draws any control, by looking up the component for its kind. */
export const Control = <K extends Kind>(kind: K, props: ControlProps<K>) =>
  controlComponents[kind](props);
