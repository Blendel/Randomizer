import type { RNG } from "../types.js";

const booleano = (rng: RNG): boolean => rng() < 0.5;
export default booleano;
