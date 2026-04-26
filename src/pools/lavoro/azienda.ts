import type { RNG } from "../../types.js";

const PREFIX = [
  "Nova", "Stellar", "Apex", "Quantum", "Vertex", "Prime", "Core", "Edge",
  "Helios", "Vega", "Atlas", "Delta", "Orion", "Sigma", "Omega",
];
const SUFFIX = [
  "Tech", "Solutions", "Systems", "Group", "Industries", "Labs",
  "Dynamics", "Networks", "Holdings", "Partners", "Consulting", "Software",
];
const FORMA = ["S.p.A.", "S.r.l.", "S.r.l.s.", "& Co.", "Ltd.", "Inc."];

const azienda = (rng: RNG): string => {
  const a = PREFIX[Math.floor(rng() * PREFIX.length)]!;
  const b = SUFFIX[Math.floor(rng() * SUFFIX.length)]!;
  const f = FORMA[Math.floor(rng() * FORMA.length)]!;
  return `${a} ${b} ${f}`;
};

export default azienda;
