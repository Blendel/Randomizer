import type { RNG } from "../../types.js";

const hsl = (rng: RNG): string => {
  const h = Math.floor(rng() * 360);
  const s = Math.floor(rng() * 101);
  const l = Math.floor(rng() * 101);
  return `hsl(${h}, ${s}%, ${l}%)`;
};

export default hsl;
