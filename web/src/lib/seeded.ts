/** Random numbers that come out the same on every build, so a picture doesn't change by itself. */
export const seeded = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
