import type { RNG } from "../../types.js";

const CODES = [
  100, 101, 200, 201, 202, 204, 301, 302, 304, 307, 308,
  400, 401, 403, 404, 405, 408, 409, 410, 418, 422, 429,
  500, 501, 502, 503, 504,
];

const httpStatus = (rng: RNG): number => CODES[Math.floor(rng() * CODES.length)]!;

export default httpStatus;
