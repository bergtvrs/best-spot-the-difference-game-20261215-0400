// A small seeded random number generator (mulberry32) plus helpers. The same seed always
// gives the same decoration scatter, which is what makes the twin panels truly identical
// except for their registered differences, and the screenshot scenes repeatable.

export function createRandom(seed) {
  let a = seed | 0;
  return function random() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Deterministic float in [min, max) from a seeded generator. */
export function randomRange(random, min, max) {
  return min + random() * (max - min);
}

/** Deterministic integer in [min, max] inclusive from a seeded generator. */
export function randomInt(random, min, max) {
  return min + Math.floor(random() * (max - min + 1));
}

/** Pick one entry from a list with a seeded generator. */
export function randomPick(random, list) {
  return list[Math.floor(random() * list.length) % list.length];
}
