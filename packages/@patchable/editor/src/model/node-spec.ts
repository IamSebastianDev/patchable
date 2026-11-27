import type { NodeModel } from './node-model.js';
import { present } from './present.js';

export const nodeSpec = ({ type, id, x, y, params }: NodeModel) => {
  const values = present(
    Object.fromEntries(Object.entries(params).map(([name, value]) => [name, value()])),
  );

  return {
    id: id(),
    type,
    ...present({ x: x(), y: y() }),
    ...(Object.keys(values).length > 0 && { params: values as Record<string, number | string> }),
  };
};
