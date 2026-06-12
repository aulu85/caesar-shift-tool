import assert from "node:assert/strict";
import test from "node:test";

import {
  GREEK,
  LATIN,
  analyze,
  detectAlphabet,
  normalizeShift,
  transform,
} from "../src/caesar.ts";
import { parseArgs, run } from "../src/cli.ts";

test("encode shifts latin letters forward", () => {
  assert.equal(transform("attack at dawn", { shift: 3 }), "dwwdfn dw gdzq");
});

test("decode restores the plaintext", () => {
  assert.equal(transform("dwwdfn dw gdzq", { shift: 3, direction: "decode" }), "attack at dawn");
});

test("shifts wrap past the alphabet end", () => {
  assert.equal(transform("xyz", { shift: 3 }), "abc");
});

test("negative shifts move backwards", () => {
  assert.equal(transform("abc", { shift: -3 }), "xyz");
});

test("normalizeShift keeps a positive remainder", () => {
  assert.equal(normalizeShift(-1, 26), 25);
  assert.equal(normalizeShift(29, 26), 3);
});

test("non integer shifts are rejected", () => {
  assert.throws(() => normalizeShift(1.5, 26), TypeError);
});

test("case and punctuation survive a round trip", () => {
  const plain = "Meet me at 09:30, please.";
  const cipher = transform(plain, { shift: 11 });
  assert.equal(transform(cipher, { shift: 11, direction: "decode" }), plain);
});

test("greek text is detected and shifted", () => {
  assert.equal(detectAlphabet("λογος"), GREEK);
  assert.equal(transform("αβγ", { shift: 1 }), "βγδ");
});

test("latin detection wins on latin samples", () => {
  assert.equal(detectAlphabet("hello world"), LATIN);
});

test("analyze counts letters against other characters", () => {
  assert.deepEqual(analyze("abc 123", LATIN), { alphabet: "latin", letters: 3, other: 4 });
});

test("cli parsing collects positional words", () => {
  const options = parseArgs(["--decode", "hello", "--shift", "4"]);
  assert.equal(options.text, "hello");
  assert.equal(options.shift, 4);
  assert.equal(options.direction, "decode");
});

test("cli rejects unknown flags", () => {
  assert.throws(() => parseArgs(["--nope", "text"]), /unknown flag/);
});

test("cli run emits json when asked", () => {
  const payload = JSON.parse(run(["abc", "--shift", "1", "--json"])) as { output: string };
  assert.equal(payload.output, "bcd");
});
