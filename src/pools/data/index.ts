import type { RNG } from "../../types.js";

const MS_PER_DAY = 86_400_000;
const MIN_TS = Date.UTC(1900, 0, 1);
const MAX_TS = Date.UTC(2025, 11, 31);
const RANGE_DAYS = Math.floor((MAX_TS - MIN_TS) / MS_PER_DAY);

const data = (rng: RNG): string => {
  const days = Math.floor(rng() * (RANGE_DAYS + 1));
  const d = new Date(MIN_TS + days * MS_PER_DAY);
  const yyyy = d.getUTCFullYear();
  const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(d.getUTCDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
};

export default data;
