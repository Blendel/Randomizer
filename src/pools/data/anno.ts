import type { RNG } from "../../types.js";

const anno = (rng: RNG): number => 1900 + Math.floor(rng() * 126);
export default anno;
