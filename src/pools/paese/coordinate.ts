import type { RNG } from "../../types.js";

const coordinate = (rng: RNG): string => {
  const lat = (rng() * 180 - 90).toFixed(6);
  const lng = (rng() * 360 - 180).toFixed(6);
  return `${lat}, ${lng}`;
};

export default coordinate;
