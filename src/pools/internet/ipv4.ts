import type { RNG } from "../../types.js";

const ipv4 = (rng: RNG): string => {
  const o = (): number => Math.floor(rng() * 256);
  return `${o()}.${o()}.${o()}.${o()}`;
};

export default ipv4;
