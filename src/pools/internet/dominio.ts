import type { RNG } from "../../types.js";

const PAROLE = [
  "alpha", "beta", "gamma", "delta", "echo", "foxtrot", "nova", "stellar",
  "quantum", "matrix", "neural", "cyber", "digital", "smart", "swift",
  "rapid", "global", "micro", "macro", "tech", "soft", "data", "code",
  "lab", "hub", "cloud", "edge", "core",
];
const TLD = [".com", ".net", ".org", ".io", ".dev", ".it", ".eu", ".app", ".tech", ".ai"];

const dominio = (rng: RNG): string => {
  const a = PAROLE[Math.floor(rng() * PAROLE.length)]!;
  const b = PAROLE[Math.floor(rng() * PAROLE.length)]!;
  const tld = TLD[Math.floor(rng() * TLD.length)]!;
  return `${a}${b}${tld}`;
};

export default dominio;
