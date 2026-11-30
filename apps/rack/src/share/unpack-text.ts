/** The text that was packed, or nothing where it did not arrive whole. */
export const unpackText = async (packed: string) => {
  try {
    const binary = atob(packed.replaceAll('-', '+').replaceAll('_', '/'));
    const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));

    return await new Response(stream).text();
  } catch {
    return undefined;
  }
};
