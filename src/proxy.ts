import type { RNG } from "./types.js";
import type { LoadedNode, SelfValue } from "./loader.js";

interface Ctx {
  rng: RNG;
}

const NODE_TAG = Symbol("RandomizerNode");
const INSPECT = Symbol.for("nodejs.util.inspect.custom");

export function createNode(node: LoadedNode, ctx: Ctx, pathParts: readonly string[]): unknown {
  const target: object = Object.freeze(Object.create(null));
  return new Proxy(target, {
    get(_t, key) {
      if (key === NODE_TAG) return { node, pathParts };

      if (typeof key === "symbol") {
        if (key === Symbol.toPrimitive) {
          return (hint: string) => coerce(materialize(node, ctx, pathParts), hint);
        }
        if (key === Symbol.toStringTag) return "RandomizerNode";
        if (key === Symbol.iterator) return undefined;
        if (key === INSPECT) {
          return () => `[RandomizerNode ${pathParts.join(".") || "<root>"}]`;
        }
        return undefined;
      }

      switch (key) {
        case "then":
          return undefined;
        case "toJSON":
          return () => materialize(node, ctx, pathParts);
        case "toString":
          return () => String(coerce(materialize(node, ctx, pathParts), "string"));
        case "valueOf":
          return () => materialize(node, ctx, pathParts);
        case "constructor":
          return Object;
      }

      const child = node.children.get(key);
      if (child) {
        return createNode(child, ctx, [...pathParts, key]);
      }

      throw new Error(
        `Randomizer: path '${[...pathParts, key].join(".")}' non esiste; pool disponibili a questo livello: ${
          [...node.children.keys()].sort().join(", ") || "(nessuno)"
        }.`,
      );
    },
    has(_t, key) {
      if (typeof key === "symbol") return false;
      return node.children.has(key);
    },
    ownKeys() {
      return [...node.children.keys()];
    },
    getOwnPropertyDescriptor(_t, key) {
      if (typeof key === "symbol") return undefined;
      if (!node.children.has(key)) return undefined;
      return { configurable: true, enumerable: true, value: undefined };
    },
    set() {
      throw new Error("Randomizer: i nodi sono sola lettura.");
    },
    deleteProperty() {
      throw new Error("Randomizer: i nodi sono sola lettura.");
    },
  });
}

function materialize(node: LoadedNode, ctx: Ctx, pathParts: readonly string[]): unknown {
  if (node.self === undefined) {
    throw new Error(
      `Randomizer: '${pathParts.join(".") || "<root>"}' è un ramo, non ha valore terminale; naviga su uno dei figli: ${
        [...node.children.keys()].sort().join(", ") || "(nessuno)"
      }.`,
    );
  }
  return pickFromSelf(node.self, ctx);
}

function pickFromSelf(self: SelfValue, ctx: Ctx): unknown {
  if (Array.isArray(self)) {
    if (self.length === 0) {
      throw new Error("Randomizer: pool vuoto.");
    }
    const idx = Math.floor(ctx.rng() * self.length);
    return self[idx];
  }
  return (self as (rng: RNG) => unknown)(ctx.rng);
}

function coerce(value: unknown, hint: string): string | number | boolean | bigint | symbol | null {
  if (hint === "number") return Number(value as never);
  if (hint === "string") return String(value);
  if (value === null) return null;
  const t = typeof value;
  if (t === "string" || t === "number" || t === "boolean" || t === "bigint" || t === "symbol") {
    return value as string | number | boolean | bigint | symbol;
  }
  return String(value);
}
