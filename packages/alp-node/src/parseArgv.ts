import { parseArgs } from "node:util";

export type ParsedArgv = Record<string, any>;

const setNested = (
  target: ParsedArgv,
  path: string[],
  value: unknown,
): void => {
  let current = target;
  for (const key of path.slice(0, -1)) {
    const next = current[key];
    if (typeof next !== "object" || next === null || Array.isArray(next)) {
      current[key] = {};
    }
    current = current[key] as ParsedArgv;
  }
  current[path.at(-1)!] = value;
};

/**
 * Parses command line arguments.
 * Values are strings or `true` (flag without value): there is no number coercion.
 * `stringOptions` are options that take a value, so `--port 3000` works;
 * any other option needs `--name=value` (otherwise it is `true`).
 * Dotted keys are nested (`--a.b=c` gives `{ a: { b: "c" } }`),
 * and `--no-x` gives `{ x: false }`.
 */
export const parseArgv = (
  args: string[],
  stringOptions: string[] = [],
): ParsedArgv => {
  const { values, positionals } = parseArgs({
    args,
    strict: false,
    allowPositionals: true,
    options: Object.fromEntries(
      stringOptions.map((name) => [name, { type: "string" }] as const),
    ),
  });

  const result: ParsedArgv = { _: positionals };
  for (const [rawKey, rawValue] of Object.entries(values)) {
    let key = rawKey;
    let value: unknown = rawValue;
    if (rawValue === true && key.startsWith("no-") && key.length > 3) {
      key = key.slice(3);
      value = false;
    }
    setNested(result, key.split("."), value);
  }
  return result;
};
