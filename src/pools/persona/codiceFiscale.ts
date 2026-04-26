import type { RNG } from "../../types.js";

const VOCALI = "AEIOU";
const CONSONANTI = "BCDFGHJKLMNPQRSTVWXYZ";
const MONTH_LETTERS = "ABCDEHLMPRST";

const NOMI = [
  "MARIO", "LUCA", "ANDREA", "FRANCESCO", "MATTEO", "ALESSANDRO", "DAVIDE",
  "STEFANO", "ROBERTO", "GIULIA", "ANNA", "MARIA", "SARA", "MARTINA",
  "LAURA", "ELENA", "FEDERICA", "CHIARA", "VALENTINA", "ALICE",
];
const COGNOMI = [
  "ROSSI", "BIANCHI", "FERRARI", "ESPOSITO", "RUSSO", "CONTI", "ROMANO",
  "GALLO", "MANCINI", "COSTA", "GIORDANO", "RIZZO", "LOMBARDI", "MORETTI",
];
const BELFIORE = [
  "H501", "F205", "F839", "L219", "G273", "A944", "D612", "G224",
  "L840", "C351", "I726", "L378", "F704",
];

const ODD: Record<string, number> = {
  "0": 1, "1": 0, "2": 5, "3": 7, "4": 9, "5": 13, "6": 15, "7": 17, "8": 19, "9": 21,
  A: 1, B: 0, C: 5, D: 7, E: 9, F: 13, G: 15, H: 17, I: 19, J: 21, K: 2, L: 4,
  M: 18, N: 20, O: 11, P: 3, Q: 6, R: 8, S: 12, T: 14, U: 16, V: 10, W: 22, X: 25, Y: 24, Z: 23,
};
const EVEN: Record<string, number> = {
  "0": 0, "1": 1, "2": 2, "3": 3, "4": 4, "5": 5, "6": 6, "7": 7, "8": 8, "9": 9,
  A: 0, B: 1, C: 2, D: 3, E: 4, F: 5, G: 6, H: 7, I: 8, J: 9, K: 10, L: 11,
  M: 12, N: 13, O: 14, P: 15, Q: 16, R: 17, S: 18, T: 19, U: 20, V: 21, W: 22, X: 23, Y: 24, Z: 25,
};

function consonants(s: string): string {
  return s.split("").filter((c) => CONSONANTI.includes(c)).join("");
}
function vowels(s: string): string {
  return s.split("").filter((c) => VOCALI.includes(c)).join("");
}
function pad3(s: string): string {
  return (s + "XXX").slice(0, 3);
}

function cognomeCode(c: string): string {
  return pad3(consonants(c) + vowels(c));
}
function nomeCode(n: string): string {
  const cn = consonants(n);
  if (cn.length >= 4) return cn[0]! + cn[2]! + cn[3]!;
  return pad3(cn + vowels(n));
}

function checksum(cf15: string): string {
  let total = 0;
  for (let i = 0; i < 15; i++) {
    const ch = cf15[i]!;
    total += i % 2 === 0 ? ODD[ch]! : EVEN[ch]!;
  }
  return String.fromCharCode("A".charCodeAt(0) + (total % 26));
}

function pick<T>(rng: RNG, arr: readonly T[]): T {
  return arr[Math.floor(rng() * arr.length)]!;
}

const codiceFiscale = (rng: RNG): string => {
  const nome = pick(rng, NOMI);
  const cognome = pick(rng, COGNOMI);
  const sesso = rng() < 0.5 ? "M" : "F";
  const anno = 1940 + Math.floor(rng() * 70);
  const meseIdx = Math.floor(rng() * 12);
  const giorno = 1 + Math.floor(rng() * 28);
  const belfiore = pick(rng, BELFIORE);

  const cf15 =
    cognomeCode(cognome) +
    nomeCode(nome) +
    String(anno % 100).padStart(2, "0") +
    MONTH_LETTERS[meseIdx]! +
    String(sesso === "F" ? giorno + 40 : giorno).padStart(2, "0") +
    belfiore;

  return cf15 + checksum(cf15);
};

export default codiceFiscale;
