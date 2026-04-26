import type { RNG } from "../../types.js";

const PREFISSI = ["320", "328", "333", "334", "335", "338", "339", "340", "342", "346", "347", "349", "351", "366", "388", "389", "391", "392", "393"];

const telefono = (rng: RNG): string => {
  const pref = PREFISSI[Math.floor(rng() * PREFISSI.length)]!;
  let rest = "";
  for (let i = 0; i < 7; i++) rest += Math.floor(rng() * 10);
  return `+39 ${pref} ${rest}`;
};

export default telefono;
