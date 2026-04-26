import type { RNG } from "../../types.js";

const ora = (rng: RNG): string => {
  const h = String(Math.floor(rng() * 24)).padStart(2, "0");
  const m = String(Math.floor(rng() * 60)).padStart(2, "0");
  return `${h}:${m}`;
};

export default ora;
