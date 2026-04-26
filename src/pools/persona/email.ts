import type { RNG } from "../../types.js";

const NOMI = [
  "marco", "luca", "anna", "sara", "giulia", "matteo", "andrea", "chiara",
  "francesco", "elena", "davide", "alice", "stefano", "valentina", "lorenzo",
];
const COGNOMI = [
  "rossi", "bianchi", "ferrari", "russo", "conti", "romano", "esposito",
  "gallo", "mancini", "costa", "rizzo", "moretti",
];
const DOMINI = [
  "gmail.com", "yahoo.it", "hotmail.com", "libero.it", "outlook.com",
  "icloud.com", "tiscali.it", "virgilio.it", "alice.it", "pec.it",
];
const SEPARATORI = [".", "_", "-", ""];

function pick<T>(rng: RNG, a: readonly T[]): T {
  return a[Math.floor(rng() * a.length)]!;
}

const email = (rng: RNG): string => {
  const n = pick(rng, NOMI);
  const c = pick(rng, COGNOMI);
  const sep = pick(rng, SEPARATORI);
  const suffix = rng() < 0.4 ? String(Math.floor(rng() * 100)) : "";
  const dom = pick(rng, DOMINI);
  return `${n}${sep}${c}${suffix}@${dom}`;
};

export default email;
