import type { RNG } from "../../types.js";

const ALPHA = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz";
const DIGITS = "23456789";
const SYMBOLS = "!@#$%&*?-_";
const ALL = ALPHA + DIGITS + SYMBOLS;

const password = (rng: RNG): string => {
  const len = 12 + Math.floor(rng() * 5);
  let s = "";
  for (let i = 0; i < len; i++) s += ALL[Math.floor(rng() * ALL.length)];
  return s;
};

export default password;
