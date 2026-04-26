import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { mulberry32, randomSeed } from "./rng.js";
import { loadPoolsDir, mergeNodes, emptyNode, type LoadedNode } from "./loader.js";
import { createNode } from "./proxy.js";
import type { RandomizerOptions } from "./types.js";

const DEFAULT_POOLS_DIR = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "pools",
);

export type RandomizerNode = {
  readonly [key: string]: RandomizerNode;
} & {
  toString(): string;
  valueOf(): unknown;
  toJSON(): unknown;
};

export async function createRandomizer(
  opts: RandomizerOptions = {},
): Promise<RandomizerNode> {
  const includeDefaults = opts.includeDefaults !== false;
  const seed = opts.seed ?? randomSeed();
  const rng = mulberry32(seed);

  let tree: LoadedNode = emptyNode();
  if (includeDefaults) {
    tree = await loadPoolsDir(DEFAULT_POOLS_DIR);
  }
  if (opts.poolsDir) {
    const consumer = await loadPoolsDir(path.resolve(opts.poolsDir));
    tree = mergeNodes(tree, consumer);
  }

  return createNode(tree, { rng }, []) as RandomizerNode;
}

export const randomizer: RandomizerNode = await createRandomizer({});

export type { RandomizerOptions, Pool, Generator, RNG } from "./types.js";
