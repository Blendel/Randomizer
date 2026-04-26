import { promises as fs } from "node:fs";
import { existsSync } from "node:fs";
import * as path from "node:path";
import { pathToFileURL } from "node:url";

export type SelfValue = readonly unknown[] | ((rng: () => number) => unknown);

export interface LoadedNode {
  self?: SelfValue;
  children: Map<string, LoadedNode>;
}

const POOL_EXT = new Set([".js", ".mjs", ".ts", ".mts"]);
const IDENTIFIER = /^[A-Za-z_][A-Za-z0-9_]*$/;

export async function loadPoolsDir(absDir: string): Promise<LoadedNode> {
  const stat = await fs.stat(absDir).catch(() => null);
  if (!stat || !stat.isDirectory()) {
    throw new Error(`Randomizer: poolsDir non esistente o non directory: ${absDir}`);
  }
  return await scanDir(absDir, []);
}

async function scanDir(dir: string, pathSoFar: string[]): Promise<LoadedNode> {
  const node: LoadedNode = { children: new Map() };
  const entries = await fs.readdir(dir, { withFileTypes: true });

  type Candidate = { name: string; file?: string; subdir?: string };
  const candidates = new Map<string, Candidate>();
  let indexFileSrc: string | null = null;

  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      const name = entry.name;
      validateIdentifier(name, full);
      const c = candidates.get(name) ?? { name };
      c.subdir = full;
      candidates.set(name, c);
      continue;
    }
    if (!entry.isFile()) continue;
    const ext = path.extname(entry.name);
    if (!POOL_EXT.has(ext)) continue;
    const base = path.basename(entry.name, ext);

    if (base === "index") {
      if (indexFileSrc) {
        throw new Error(
          `Randomizer: in '${dir}' esistono più file index (.js/.mjs); tienine uno solo.`,
        );
      }
      indexFileSrc = full;
      const value = await importDefault(full);
      assimilate(node, value, full, pathSoFar, /*asSelf*/ true);
      continue;
    }

    validateIdentifier(base, full);
    const c = candidates.get(base) ?? { name: base };
    if (c.file) {
      throw new Error(
        `Randomizer: il pool '${joinPath([...pathSoFar, base])}' è dichiarato in più file (${c.file} e ${full}).`,
      );
    }
    c.file = full;
    candidates.set(base, c);
  }

  for (const c of candidates.values()) {
    const childPath = [...pathSoFar, c.name];
    let child: LoadedNode = { children: new Map() };

    if (c.subdir) {
      child = await scanDir(c.subdir, childPath);
    }

    if (c.file) {
      const value = await importDefault(c.file);
      const dirHadSelfFromIndex = child.self !== undefined;
      if (dirHadSelfFromIndex) {
        const idx =
          c.subdir &&
          ["index.js", "index.mjs"]
            .map((n) => path.join(c.subdir!, n))
            .find((p) => existsSync(p));
        throw new Error(
          `Randomizer: il pool '${joinPath(childPath)}' ha doppio self-value: ${c.file} e ${idx ?? c.subdir}; scegli una sola forma.`,
        );
      }
      assimilate(child, value, c.file, childPath, /*asSelf*/ true);
    }

    if (node.children.has(c.name)) {
      throw new Error(
        `Randomizer: collisione su '${joinPath(childPath)}' tra index e ${c.file ?? c.subdir}.`,
      );
    }
    node.children.set(c.name, child);
  }

  return node;
}

function assimilate(
  target: LoadedNode,
  value: unknown,
  src: string,
  pathSoFar: string[],
  asSelf: boolean,
): void {
  if (Array.isArray(value)) {
    if (asSelf) {
      target.self = value as readonly unknown[];
      return;
    }
  }
  if (typeof value === "function") {
    if (asSelf) {
      target.self = value as SelfValue;
      return;
    }
  }
  if (typeof value === "object" && value !== null && !Array.isArray(value)) {
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      validateIdentifier(k, src);
      if (target.children.has(k)) {
        throw new Error(
          `Randomizer: collisione su '${joinPath([...pathSoFar, k])}' definendo ${src}.`,
        );
      }
      const child: LoadedNode = { children: new Map() };
      if (Array.isArray(v) || typeof v === "function") {
        child.self = v as SelfValue;
      } else if (typeof v === "object" && v !== null) {
        assimilate(child, v, src, [...pathSoFar, k], false);
      } else {
        throw new Error(
          `Randomizer: valore non valido per '${joinPath([...pathSoFar, k])}' in ${src} (atteso array/funzione/oggetto, ricevuto ${typeof v}).`,
        );
      }
      target.children.set(k, child);
    }
    return;
  }
  throw new Error(
    `Randomizer: il default export di ${src} non è un Pool valido (atteso: array, oggetto o funzione, ricevuto: ${typeof value}).`,
  );
}

async function importDefault(file: string): Promise<unknown> {
  const url = pathToFileURL(file).href;
  const mod = (await import(url)) as { default?: unknown };
  if (!("default" in mod) || mod.default === undefined) {
    throw new Error(`Randomizer: il file ${file} deve avere un 'export default'.`);
  }
  return mod.default;
}

function validateIdentifier(name: string, src: string): void {
  if (!IDENTIFIER.test(name)) {
    throw new Error(
      `Randomizer: nome non valido '${name}' in ${src}; deve essere [A-Za-z_][A-Za-z0-9_]*.`,
    );
  }
}

function joinPath(parts: string[]): string {
  return parts.length ? parts.join(".") : "<root>";
}

export function mergeNodes(base: LoadedNode, override: LoadedNode): LoadedNode {
  const out: LoadedNode = { children: new Map() };
  if (override.self !== undefined) out.self = override.self;
  else if (base.self !== undefined) out.self = base.self;

  for (const [k, v] of base.children) out.children.set(k, cloneNode(v));
  for (const [k, v] of override.children) {
    const existing = out.children.get(k);
    out.children.set(k, existing ? mergeNodes(existing, v) : cloneNode(v));
  }
  return out;
}

function cloneNode(n: LoadedNode): LoadedNode {
  const out: LoadedNode = { children: new Map() };
  if (n.self !== undefined) out.self = n.self;
  for (const [k, v] of n.children) out.children.set(k, cloneNode(v));
  return out;
}

export function emptyNode(): LoadedNode {
  return { children: new Map() };
}
