import type { RNG } from "../../types.js";

const HEX = "0123456789ABCDEF";
const hex = (rng: RNG): string => {
  let s = "#";
  for (let i = 0; i < 6; i++) s += HEX[Math.floor(rng() * 16)];
  return s;
};

export default hex;
