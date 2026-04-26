import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { mulberry32, randomSeed } from "../src/rng.js";

describe("rng", () => {
  it("è deterministico con stesso seed", () => {
    const a = mulberry32(42);
    const b = mulberry32(42);
    for (let i = 0; i < 50; i++) {
      assert.equal(a(), b());
    }
  });

  it("seeds diversi producono sequenze diverse", () => {
    const a = mulberry32(1);
    const b = mulberry32(2);
    let allEqual = true;
    for (let i = 0; i < 20; i++) {
      if (a() !== b()) {
        allEqual = false;
        break;
      }
    }
    assert.equal(allEqual, false);
  });

  it("ritorna valori in [0,1)", () => {
    const r = mulberry32(123);
    for (let i = 0; i < 1000; i++) {
      const v = r();
      assert.ok(v >= 0 && v < 1, `valore fuori range: ${v}`);
    }
  });

  it("randomSeed ritorna un uint32", () => {
    const s = randomSeed();
    assert.ok(Number.isInteger(s));
    assert.ok(s >= 0 && s < 0x100000000);
  });
});
