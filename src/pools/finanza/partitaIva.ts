import type { RNG } from "../../types.js";

const partitaIva = (rng: RNG): string => {
  const digits: number[] = [];
  for (let i = 0; i < 10; i++) digits.push(Math.floor(rng() * 10));
  let sum = 0;
  for (let i = 0; i < 10; i++) {
    let d = digits[i]!;
    if (i % 2 === 1) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
  }
  const check = (10 - (sum % 10)) % 10;
  return digits.join("") + String(check);
};

export default partitaIva;
