import type { RNG } from "../../types.js";

const ALPHA = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

const iban = (rng: RNG): string => {
  const cin = ALPHA[Math.floor(rng() * 26)]!;
  let abi = "";
  for (let i = 0; i < 5; i++) abi += Math.floor(rng() * 10);
  let cab = "";
  for (let i = 0; i < 5; i++) cab += Math.floor(rng() * 10);
  let cc = "";
  for (let i = 0; i < 12; i++) cc += Math.floor(rng() * 10);
  const check = String(10 + Math.floor(rng() * 90));
  return `IT${check}${cin}${abi}${cab}${cc}`;
};

export default iban;
