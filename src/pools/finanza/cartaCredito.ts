import type { RNG } from "../../types.js";

const PREFIXES = ["4532", "4716", "4929", "5425", "5555", "5105", "374245", "378282", "6011"];

function luhn(num: string): number {
  let sum = 0;
  let alt = true;
  for (let i = num.length - 1; i >= 0; i--) {
    let d = Number(num[i]!);
    if (alt) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    alt = !alt;
  }
  return (10 - (sum % 10)) % 10;
}

const cartaCredito = (rng: RNG): string => {
  const pref = PREFIXES[Math.floor(rng() * PREFIXES.length)]!;
  const targetLen = pref.startsWith("3") ? 15 : 16;
  let body = pref;
  while (body.length < targetLen - 1) body += String(Math.floor(rng() * 10));
  const check = luhn(body + "0");
  return body + String(check);
};

export default cartaCredito;
