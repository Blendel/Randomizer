import type { RNG } from "../../types.js";

const rgb = (rng: RNG): string => {
  const r = Math.floor(rng() * 256);
  const g = Math.floor(rng() * 256);
  const b = Math.floor(rng() * 256);
  return `rgb(${r}, ${g}, ${b})`;
};

export default rgb;
