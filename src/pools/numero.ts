import type { RNG } from "../types.js";

const numero = (rng: RNG): number => Math.floor(rng() * 101);
export default numero;
