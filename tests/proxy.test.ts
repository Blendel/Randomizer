import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { mulberry32 } from "../src/rng.js";
import type { LoadedNode } from "../src/loader.js";
import { createNode } from "../src/proxy.js";

function buildTree(): LoadedNode {
  const root: LoadedNode = { children: new Map() };

  const nome: LoadedNode = { children: new Map(), self: ["Mario", "Anna", "Luca"] as const };
  root.children.set("nome", nome);

  const numero: LoadedNode = {
    children: new Map(),
    self: (rng) => Math.floor(rng() * 100),
  };
  root.children.set("numero", numero);

  const paese: LoadedNode = { children: new Map() };
  paese.children.set("regione", { children: new Map(), self: ["Lazio", "Lombardia"] });
  paese.children.set("citta", { children: new Map(), self: ["Roma", "Milano"] });
  root.children.set("paese", paese);

  return root;
}

describe("proxy", () => {
  it("naviga e coerce un pool array via toString", () => {
    const r = createNode(buildTree(), { rng: mulberry32(1) }, []) as Record<string, unknown>;
    const v = `${r["nome"]}`;
    assert.ok(["Mario", "Anna", "Luca"].includes(v));
  });

  it("naviga su path multipli", () => {
    const r = createNode(buildTree(), { rng: mulberry32(1) }, []) as Record<
      string,
      Record<string, unknown>
    >;
    const reg = `${r["paese"]!["regione"]}`;
    const cit = `${r["paese"]!["citta"]}`;
    assert.ok(["Lazio", "Lombardia"].includes(reg));
    assert.ok(["Roma", "Milano"].includes(cit));
  });

  it("coerce a number un Generator", () => {
    const r = createNode(buildTree(), { rng: mulberry32(1) }, []) as Record<string, unknown>;
    const n = +(r["numero"] as number);
    assert.ok(Number.isInteger(n));
    assert.ok(n >= 0 && n < 100);
  });

  it("JSON.stringify materializza il valore", () => {
    const r = createNode(buildTree(), { rng: mulberry32(1) }, []) as Record<string, unknown>;
    const json = JSON.stringify({ n: r["nome"] });
    const parsed = JSON.parse(json) as { n: string };
    assert.ok(["Mario", "Anna", "Luca"].includes(parsed.n));
  });

  it("path inesistente lancia errore con elenco disponibili", () => {
    const r = createNode(buildTree(), { rng: mulberry32(1) }, []) as Record<string, unknown>;
    assert.throws(() => void r["inesistente"], /path 'inesistente' non esiste/);
  });

  it("ramo senza self lancia errore alla coercion", () => {
    const r = createNode(buildTree(), { rng: mulberry32(1) }, []) as Record<string, unknown>;
    assert.throws(() => `${r["paese"]}`, /è un ramo/);
  });

  it("seed deterministico produce stessa sequenza", () => {
    const t1 = buildTree();
    const t2 = buildTree();
    const r1 = createNode(t1, { rng: mulberry32(7) }, []) as Record<string, unknown>;
    const r2 = createNode(t2, { rng: mulberry32(7) }, []) as Record<string, unknown>;
    for (let i = 0; i < 20; i++) {
      assert.equal(`${r1["nome"]}`, `${r2["nome"]}`);
    }
  });

  it("readonly: non si può scrivere su un nodo", () => {
    const r = createNode(buildTree(), { rng: mulberry32(1) }, []) as Record<string, unknown>;
    assert.throws(() => {
      r["x"] = 1;
    }, /sola lettura/);
  });

  it("non è scambiato per Promise (then = undefined)", () => {
    const r = createNode(buildTree(), { rng: mulberry32(1) }, []) as Record<string, unknown>;
    const node = r["nome"] as { then?: unknown };
    assert.equal(node.then, undefined);
  });
});
