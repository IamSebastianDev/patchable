/** The node a pin belongs to. Control pins, which have no dot, never move. */
export const ownerOf = (pin: string) => (pin.includes('.') ? pin.split('.')[0] : undefined);
