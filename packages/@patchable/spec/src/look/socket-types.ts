/** Sockets that are only fitted for the look of them: nothing is ever plugged in. */
export const socketTypes = [
  'audio',
  'phones',
  'rca',
  'xlr',
  'combo',
  'midi',
  'usb-c',
  'usb-b',
  'sd',
  'microsd',
  'dc',
] as const;

export type SocketType = (typeof socketTypes)[number];
