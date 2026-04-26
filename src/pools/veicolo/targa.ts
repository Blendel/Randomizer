import type { RNG } from "../../types.js";

const LETTERE = "ABCDEFGHJKLMNPRSTVWXYZ";

const targa = (rng: RNG): string => {
  const l = (): string => LETTERE[Math.floor(rng() * LETTERE.length)]!;
  const d = (): string => String(Math.floor(rng() * 10));
  return `${l()}${l()}${d()}${d()}${d()}${l()}${l()}`;
};

export default targa;
