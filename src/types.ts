export type RNG = () => number;

export type Generator = ((rng: RNG) => unknown) & {
  [key: string]: Pool;
};

export type PoolBranch = { [key: string]: Pool };

export type Pool = readonly unknown[] | PoolBranch | Generator;

export interface RandomizerOptions {
  poolsDir?: string;
  seed?: number;
  includeDefaults?: boolean;
}

export interface RandomizerNode {
  [key: string]: RandomizerNode;
}
