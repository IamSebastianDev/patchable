import type { Color } from '@patchable/spec';

/** A cable written as `module.jack` at both ends. */
export const cable = (from: string, to: string, color?: Color) => {
  const [source = '', output = ''] = from.split('.');
  const [target = '', input = ''] = to.split('.');

  return {
    from: { module: source, jack: output },
    to: { module: target, jack: input },
    ...(color && { color }),
  };
};
