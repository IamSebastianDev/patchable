/**
 * What code calls its ports, by port: each is said in a comment of its own, as
 * `// @in1 Strike`.
 */
export const portNames = (code: string): Readonly<Record<string, string>> =>
  Object.fromEntries(
    [...code.matchAll(/^[ \t]*\/\/[ \t]*@(\w+)[ \t]+(\S.*?)[ \t]*$/gm)].map(([, port, name]) => [
      port!,
      name!,
    ]),
  );
