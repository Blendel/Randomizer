import type { RNG } from "../../types.js";

const PREFIX = [
  "info", "support", "admin", "contact", "hello", "team", "noreply",
  "marketing", "sales", "hr", "press", "office", "service",
];
const PAROLE = ["alpha", "beta", "nova", "matrix", "cloud", "edge", "tech", "lab"];
const TLD = [".com", ".net", ".org", ".io", ".it", ".eu"];

const email = (rng: RNG): string => {
  const p = PREFIX[Math.floor(rng() * PREFIX.length)]!;
  const a = PAROLE[Math.floor(rng() * PAROLE.length)]!;
  const b = PAROLE[Math.floor(rng() * PAROLE.length)]!;
  const tld = TLD[Math.floor(rng() * TLD.length)]!;
  return `${p}@${a}${b}${tld}`;
};

export default email;
