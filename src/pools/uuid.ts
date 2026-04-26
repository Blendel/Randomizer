import type { RNG } from "../types.js";

const HEX = "0123456789abcdef";

function hexChar(rng: RNG): string {
  return HEX[Math.floor(rng() * 16)] ?? "0";
}

function block(rng: RNG, n: number): string {
  let s = "";
  for (let i = 0; i < n; i++) s += hexChar(rng);
  return s;
}

const uuid = (rng: RNG): string => {
  const a = block(rng, 8);
  const b = block(rng, 4);
  const c = "4" + block(rng, 3);
  const yChar = HEX[8 + Math.floor(rng() * 4)] ?? "8";
  const d = yChar + block(rng, 3);
  const e = block(rng, 12);
  return `${a}-${b}-${c}-${d}-${e}`;
};

export default uuid;
