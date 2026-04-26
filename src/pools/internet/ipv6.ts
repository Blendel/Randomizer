import type { RNG } from "../../types.js";

const HEX = "0123456789abcdef";

const ipv6 = (rng: RNG): string => {
  const groups: string[] = [];
  for (let i = 0; i < 8; i++) {
    let g = "";
    for (let j = 0; j < 4; j++) g += HEX[Math.floor(rng() * 16)];
    groups.push(g);
  }
  return groups.join(":");
};

export default ipv6;
