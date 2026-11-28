/** Sockets that are only fitted for the look of them: nothing is ever plugged in. */
export const socketTypes = ['audio', 'midi', 'usb-c', 'usb-b'] as const;

export type SocketType = (typeof socketTypes)[number];
