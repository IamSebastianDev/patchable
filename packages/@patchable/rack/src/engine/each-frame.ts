/** Calls back before every repaint, until the returned function is called. */
export const eachFrame = (tick: () => void) => {
  let request: number;

  const next = () => {
    tick();
    request = requestAnimationFrame(next);
  };
  request = requestAnimationFrame(next);

  return () => cancelAnimationFrame(request);
};
