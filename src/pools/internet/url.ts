import type { RNG } from "../../types.js";

const PROTOCOLLI = ["https", "http"];
const PAROLE = ["alpha", "beta", "nova", "matrix", "cloud", "edge", "tech", "lab"];
const TLD = [".com", ".net", ".org", ".io", ".dev", ".it"];
const PATHS = ["", "/about", "/products", "/blog", "/api/v1/users", "/contact", "/login", "/dashboard"];

const url = (rng: RNG): string => {
  const proto = PROTOCOLLI[Math.floor(rng() * PROTOCOLLI.length)]!;
  const a = PAROLE[Math.floor(rng() * PAROLE.length)]!;
  const b = PAROLE[Math.floor(rng() * PAROLE.length)]!;
  const tld = TLD[Math.floor(rng() * TLD.length)]!;
  const p = PATHS[Math.floor(rng() * PATHS.length)]!;
  return `${proto}://${a}${b}${tld}${p}`;
};

export default url;
