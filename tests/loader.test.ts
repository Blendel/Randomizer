import { describe, it } from "node:test";
import assert from "node:assert/strict";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { loadPoolsDir, mergeNodes } from "../src/loader.js";
import { createNode } from "../src/proxy.js";
import { mulberry32 } from "../src/rng.js";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const FIXTURES = path.join(HERE, "fixtures");

describe("loader", () => {
  it("auto-discovery di un pool flat", async () => {
    const tree = await loadPoolsDir(path.join(FIXTURES, "basic"));
    assert.ok(tree.children.has("professioni"));
    assert.ok(tree.children.has("paese"));
    const paese = tree.children.get("paese")!;
    assert.ok(paese.children.has("regione"));
  });

  it("Pattern B: file fratello + directory", async () => {
    const tree = await loadPoolsDir(path.join(FIXTURES, "pattern_b"));
    const paese = tree.children.get("paese")!;
    assert.ok(paese.self !== undefined, "paese deve avere self-value");
    assert.ok(paese.children.has("regione"));

    const r = createNode(tree, { rng: mulberry32(1) }, []) as Record<
      string,
      Record<string, unknown> & { toString(): string }
    >;
    const paeseValue = `${r["paese"]}`;
    assert.ok(["Italia", "Francia"].includes(paeseValue));
    const reg = `${r["paese"]!["regione"]}`;
    assert.ok(["Lazio", "Lombardia"].includes(reg));
  });

  it("Doppio self-value (file + index) lancia errore", async () => {
    await assert.rejects(
      () => loadPoolsDir(path.join(FIXTURES, "double_self")),
      /doppio self-value/,
    );
  });

  it("Nome file non identifier lancia errore", async () => {
    await assert.rejects(
      () => loadPoolsDir(path.join(FIXTURES, "invalid_name")),
      /nome non valido/,
    );
  });

  it("Merge consumer su default: il consumer vince", async () => {
    const base = await loadPoolsDir(path.join(FIXTURES, "override_base"));
    const user = await loadPoolsDir(path.join(FIXTURES, "override_user"));
    const merged = mergeNodes(base, user);

    const r = createNode(merged, { rng: mulberry32(1) }, []) as Record<string, unknown>;
    const v = `${r["nome"]}`;
    assert.ok(["Override1", "Override2"].includes(v), `vince consumer, ricevuto: ${v}`);
    assert.ok(merged.children.has("extra"), "il pool extra del consumer è preservato");
  });
});
