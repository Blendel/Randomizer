import type { RNG } from "../../types.js";

const cap = (rng: RNG): string => {
  let s = "";
  for (let i = 0; i < 5; i++) s += Math.floor(rng() * 10);
  return s;
};

export default cap;
