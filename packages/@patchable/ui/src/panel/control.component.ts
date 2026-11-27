import { controlComponents, type ControlProps } from './control-components.js';

/** Draws any control, by looking up the component for its kind. */
export const Control = <K extends ControlProps['control']['kind']>(
  kind: K,
  props: ControlProps<K>,
) => controlComponents[kind](props);
