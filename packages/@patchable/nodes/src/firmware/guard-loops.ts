import { type Node, parse } from 'acorn';
import type { Fault } from '@patchable/spec';
import type { Prepared } from '../instance/prepared.js';

const LOOPS = new Set([
  'ForStatement',
  'ForInStatement',
  'ForOfStatement',
  'WhileStatement',
  'DoWhileStatement',
]);

const isNode = (value: unknown): value is Node =>
  typeof value === 'object' && value !== null && 'type' in value;

const FUNCTIONS = new Set(['ArrowFunctionExpression', 'FunctionExpression']);

/** Whether the code returns a function of its own, rather than a sample. */
const returnsFunction = (node: Node) =>
  node.type === 'ReturnStatement' &&
  'argument' in node &&
  isNode(node.argument) &&
  FUNCTIONS.has(node.argument.type);

/** The body of every loop in a tree, however deep. */
const bodies = (node: Node): readonly Node[] => {
  const within = Object.values(node).flat().filter(isNode).flatMap(bodies);

  return LOOPS.has(node.type) && 'body' in node && isNode(node.body)
    ? [node.body, ...within]
    : within;
};

/** What the parser says of code it cannot read, with the line where it gave up. */
const faultOf = (error: unknown): Fault => {
  if (!(error instanceof SyntaxError)) return { message: String(error) };

  // The place is at the end of the message, as `(line:column)`.
  const [, message = error.message, line] = /^(.*) \((\d+):\d+\)$/.exec(error.message) ?? [];

  return { message: `SyntaxError: ${message}`, line: line ? Number(line) : undefined };
};

/**
 * Has every round of every loop call `__loop()` first, which is where one that
 * does not end is stopped. Nothing goes on a line of its own, so that lines keep
 * their numbers. Only code that parses is let through, and said to be `staged`
 * where it ends by returning the function to run.
 */
export const guardLoops = (code: string): Prepared => {
  try {
    const tree = parse(code, { ecmaVersion: 'latest', allowReturnOutsideFunction: true });

    // Braces around a body make room for the call, whatever the body is.
    const marks = bodies(tree)
      .flatMap(({ start, end }) => [
        { at: start, text: '{__loop();' },
        { at: end, text: '}' },
      ])
      // From the back, so that the places ahead stay where they were.
      .toSorted((a, b) => b.at - a.at);

    return {
      staged: tree.body.some(returnsFunction),
      code: marks.reduce(
        (text, mark) => text.slice(0, mark.at) + mark.text + text.slice(mark.at),
        code,
      ),
    };
  } catch (error) {
    return { fault: faultOf(error) };
  }
};
