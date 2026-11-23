export function nextRandom(rngState: number): [number, number] {
  let t = (rngState + 0x6d2b79f5) | 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  const randomFloat = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  const nextState = (rngState + 0x6d2b79f5) | 0;
  return [randomFloat, nextState];
}