import type { RNG } from "../../types.js";

const HEX = "0123456789ABCDEF";

const mac = (rng: RNG): string => {
  const groups: string[] = [];
  for (let i = 0; i < 6; i++) {
    let g = "";
    for (let j = 0; j < 2; j++) g += HEX[Math.floor(rng() * 16)];
    groups.push(g);
  }
  return groups.join(":");
};

export default mac;
