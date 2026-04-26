import type { RNG } from "../../types.js";

const VIE = [
  "Via Roma", "Via Garibaldi", "Via Mazzini", "Via Dante", "Via Verdi",
  "Via Marconi", "Via XX Settembre", "Via dei Mille", "Corso Italia",
  "Piazza del Duomo", "Viale Europa", "Lungomare",
];
const CITTA = [
  "Roma", "Milano", "Napoli", "Torino", "Bologna", "Firenze", "Venezia",
  "Genova", "Palermo", "Catania", "Bari", "Verona",
];

const indirizzo = (rng: RNG): string => {
  const via = VIE[Math.floor(rng() * VIE.length)]!;
  const numero = 1 + Math.floor(rng() * 200);
  let cap = "";
  for (let i = 0; i < 5; i++) cap += Math.floor(rng() * 10);
  const citta = CITTA[Math.floor(rng() * CITTA.length)]!;
  return `${via}, ${numero}, ${cap} ${citta}`;
};

export default indirizzo;
