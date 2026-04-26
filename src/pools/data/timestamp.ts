import type { RNG } from "../../types.js";

const MIN_TS = Date.UTC(1970, 0, 1);
const MAX_TS = Date.UTC(2050, 11, 31);

const timestamp = (rng: RNG): string => {
  const ts = MIN_TS + Math.floor(rng() * (MAX_TS - MIN_TS));
  return new Date(ts).toISOString();
};

export default timestamp;
