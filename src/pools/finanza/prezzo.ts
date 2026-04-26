import type { RNG } from "../../types.js";

const prezzo = (rng: RNG): string => {
  const v = (rng() * 9999.99).toFixed(2);
  return `€ ${v}`;
};

export default prezzo;
