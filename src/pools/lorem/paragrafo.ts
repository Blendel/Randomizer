import type { RNG } from "../../types.js";

const PAROLE = [
  "lorem", "ipsum", "dolor", "sit", "amet", "consectetur", "adipiscing",
  "elit", "sed", "do", "eiusmod", "tempor", "incididunt", "ut", "labore",
  "et", "dolore", "magna", "aliqua", "enim", "ad", "minim", "veniam",
  "quis", "nostrud", "exercitation", "ullamco", "laboris", "nisi",
  "aliquip", "ex", "ea", "commodo", "consequat", "duis", "aute", "irure",
  "voluptate", "velit", "esse", "cillum", "fugiat", "nulla", "pariatur",
];

function frase(rng: () => number): string {
  const len = 6 + Math.floor(rng() * 10);
  const words: string[] = [];
  for (let i = 0; i < len; i++) {
    words.push(PAROLE[Math.floor(rng() * PAROLE.length)]!);
  }
  words[0] = words[0]!.charAt(0).toUpperCase() + words[0]!.slice(1);
  return words.join(" ") + ".";
}

const paragrafo = (rng: RNG): string => {
  const n = 3 + Math.floor(rng() * 4);
  const frasi: string[] = [];
  for (let i = 0; i < n; i++) frasi.push(frase(rng));
  return frasi.join(" ");
};

export default paragrafo;
