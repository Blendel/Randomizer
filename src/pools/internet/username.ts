import type { RNG } from "../../types.js";

const AGGETTIVI = [
  "happy", "silent", "brave", "wild", "epic", "swift", "calm", "fierce",
  "lucky", "shiny", "lazy", "smart", "fancy", "cosmic", "stellar", "mystic",
  "neon", "atomic", "frozen", "hidden",
];
const SOSTANTIVI = [
  "tiger", "wolf", "eagle", "lion", "panda", "fox", "shark", "ninja",
  "wizard", "phoenix", "dragon", "knight", "viking", "samurai", "pirate",
  "ghost", "robot", "hacker", "sage", "ranger",
];

const username = (rng: RNG): string => {
  const a = AGGETTIVI[Math.floor(rng() * AGGETTIVI.length)]!;
  const s = SOSTANTIVI[Math.floor(rng() * SOSTANTIVI.length)]!;
  const n = Math.floor(rng() * 9999);
  return `${a}_${s}${n}`;
};

export default username;
