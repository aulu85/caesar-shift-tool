#!/usr/bin/env node
import { fileURLToPath } from "node:url";

import { analyze, detectAlphabet, findAlphabet, transform } from "./caesar.ts";
import type { Alphabet, Direction } from "./caesar.ts";

export interface CliOptions {
  text: string;
  shift: number;
  direction: Direction;
  alphabetName: string;
  json: boolean;
}

const USAGE =
  "usage: caesar <text> [--shift N] [--decode] [--alphabet latin|greek|auto] [--json]";

function resolveAlphabet(name: string): Alphabet {
  const found = findAlphabet(name);
  if (found === undefined) {
    throw new Error(`unknown alphabet ${name}`);
  }
  return found;
}

export function parseArgs(argv: string[]): CliOptions {
  const words: string[] = [];
  let shift = 3;
  let direction: Direction = "encode";
  let alphabetName = "auto";
  let json = false;

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--decode") {
      direction = "decode";
    } else if (arg === "--json") {
      json = true;
    } else if (arg === "--shift" || arg.startsWith("--shift=")) {
      const raw = arg === "--shift" ? argv[++index] : arg.slice("--shift=".length);
      if (raw === undefined || raw === "") {
        throw new Error("--shift needs a value");
      }
      shift = Number(raw);
      if (!Number.isInteger(shift)) {
        throw new Error("--shift must be an integer");
      }
    } else if (arg === "--alphabet" || arg.startsWith("--alphabet=")) {
      const raw = arg === "--alphabet" ? argv[++index] : arg.slice("--alphabet=".length);
      if (raw === undefined || raw === "") {
        throw new Error("--alphabet needs a value");
      }
      alphabetName = raw;
    } else if (arg.startsWith("--")) {
      throw new Error(`unknown flag ${arg}`);
    } else {
      words.push(arg);
    }
  }

  const text = words.join(" ");
  if (text === "") {
    throw new Error("no text given");
  }
  return { text, shift, direction, alphabetName, json };
}

export function run(argv: string[]): string {
  const options = parseArgs(argv);
  const alphabet =
    options.alphabetName === "auto"
      ? detectAlphabet(options.text)
      : resolveAlphabet(options.alphabetName);
  const output = transform(options.text, {
    shift: options.shift,
    direction: options.direction,
    alphabet,
  });
  if (options.json) {
    const stats = analyze(output, alphabet);
    return JSON.stringify({
      output,
      direction: options.direction,
      shift: options.shift,
      ...stats,
    });
  }
  return output;
}

function main(): number {
  try {
    process.stdout.write(`${run(process.argv.slice(2))}\n`);
    return 0;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    process.stderr.write(`caesar: ${message}\n${USAGE}\n`);
    return 2;
  }
}

if (process.argv[1] !== undefined && fileURLToPath(import.meta.url) === process.argv[1]) {
  process.exitCode = main();
}
