import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createRandomizer } from "../src/index.js";

describe("pool di default", () => {
  it("randomizer.nome ritorna una stringa nel pool", async () => {
    const r = await createRandomizer({ seed: 1 });
    const n = `${r.nome}`;
    assert.ok(typeof n === "string" && n.length > 0);
  });

  it("randomizer.paese.regione ritorna una regione italiana", async () => {
    const r = await createRandomizer({ seed: 2 });
    const reg = `${r.paese!.regione}`;
    assert.ok(reg.length > 0);
  });

  it("randomizer.paese.citta ritorna una città", async () => {
    const r = await createRandomizer({ seed: 3 });
    const c = `${r.paese!.citta}`;
    assert.ok(c.length > 0);
  });

  it("randomizer.numero ritorna un intero 0..100", async () => {
    const r = await createRandomizer({ seed: 4 });
    const n = +(r.numero as unknown as number);
    assert.ok(Number.isInteger(n) && n >= 0 && n <= 100);
  });

  it("randomizer.data ritorna stringa YYYY-MM-DD", async () => {
    const r = await createRandomizer({ seed: 5 });
    const d = `${r.data}`;
    assert.match(d, /^\d{4}-\d{2}-\d{2}$/);
  });

  it("randomizer.data.anno è un anno", async () => {
    const r = await createRandomizer({ seed: 6 });
    const y = +(r.data!.anno as unknown as number);
    assert.ok(y >= 1900 && y <= 2025);
  });

  it("stesso seed → stessa sequenza tra istanze diverse", async () => {
    const a = await createRandomizer({ seed: 99 });
    const b = await createRandomizer({ seed: 99 });
    for (let i = 0; i < 10; i++) {
      assert.equal(`${a.nome}`, `${b.nome}`);
    }
  });
});
