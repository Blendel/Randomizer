import type { RNG } from "../../types.js";

const mese = (rng: RNG): number => 1 + Math.floor(rng() * 12);
export default mese;
