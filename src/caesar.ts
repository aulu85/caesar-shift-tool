// Caesar shift primitives with automatic alphabet detection.

export type Direction = "encode" | "decode";

export interface Alphabet {
  readonly name: string;
  readonly lower: string;
  readonly upper: string;
}

export interface TransformOptions {
  shift: number;
  direction?: Direction;
  alphabet?: Alphabet;
}

export interface TextStats {
  alphabet: string;
  letters: number;
  other: number;
}

export const LATIN: Alphabet = {
  name: "latin",
  lower: "abcdefghijklmnopqrstuvwxyz",
  upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
};

export const GREEK: Alphabet = {
  name: "greek",
  lower: "αβγδεζηθικλμνξοπρστυφχψω",
  upper: "ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩ",
};

export const ALPHABETS: readonly Alphabet[] = [LATIN, GREEK];

export function findAlphabet(name: string): Alphabet | undefined {
  return ALPHABETS.find((item) => item.name === name);
}

// Script detection counts lowercased letters from each known alphabet and
// returns the dominant one; ties fall back to Latin so short samples stay
// predictable.
export function detectAlphabet(text: string): Alphabet {
  let latin = 0;
  let greek = 0;
  for (const char of text) {
    const lower = char.toLowerCase();
    if (LATIN.lower.includes(lower)) {
      latin += 1;
    } else if (GREEK.lower.includes(lower)) {
      greek += 1;
    }
  }
  return greek > latin ? GREEK : LATIN;
}

// Positive modulo keeps negative shifts and oversized shifts inside the
// alphabet instead of leaking a negative index into the lookup table.
export function normalizeShift(shift: number, size: number): number {
  if (!Number.isInteger(shift)) {
    throw new TypeError("shift must be an integer");
  }
  if (size <= 0) {
    throw new RangeError("alphabet size must be positive");
  }
  return ((shift % size) + size) % size;
}

function shiftOne(char: string, alphabet: Alphabet, offset: number): string {
  const lowerIndex = alphabet.lower.indexOf(char);
  if (lowerIndex >= 0) {
    return alphabet.lower[(lowerIndex + offset) % alphabet.lower.length];
  }
  const upperIndex = alphabet.upper.indexOf(char);
  if (upperIndex >= 0) {
    return alphabet.upper[(upperIndex + offset) % alphabet.upper.length];
  }
  return char;
}

export function transform(text: string, options: TransformOptions): string {
  const direction = options.direction ?? "encode";
  const alphabet = options.alphabet ?? detectAlphabet(text);
  const size = alphabet.lower.length;
  const offset = normalizeShift(direction === "decode" ? -options.shift : options.shift, size);
  let output = "";
  for (const char of text) {
    output += shiftOne(char, alphabet, offset);
  }
  return output;
}

export function analyze(text: string, alphabet: Alphabet = detectAlphabet(text)): TextStats {
  let letters = 0;
  let other = 0;
  for (const char of text) {
    const lower = char.toLowerCase();
    if (alphabet.lower.includes(lower)) {
      letters += 1;
    } else {
      other += 1;
    }
  }
  return { alphabet: alphabet.name, letters, other };
}
