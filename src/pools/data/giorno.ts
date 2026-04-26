import type { RNG } from "../../types.js";

const giorno = (rng: RNG): number => 1 + Math.floor(rng() * 28);
export default giorno;
