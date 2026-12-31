/** How hard the form check is: about 16,000 tries, well under a second on most devices. */
export const WORK = 14;
export function leadingZeros(b: Uint8Array) { let n = 0; for (const x of b) { if (!x) { n += 8; continue; } return n + Math.clz32(x) - 24; } return n; }
