# caesar-shift-tool

A dependency-free Caesar cipher utility for the terminal. Shift arithmetic is
normalised with a positive modulo, so negative shifts and shifts larger than
the alphabet wrap cleanly in both directions.

Alphabet detection counts Latin and Greek letters and selects the dominant
script. Pass `--alphabet` when the sample is too short to classify reliably.

```
node --experimental-strip-types src/cli.ts "attack at dawn" --shift 3
node --experimental-strip-types src/cli.ts "dwwdfn dw gdzq" --shift 3 --decode
node --experimental-strip-types --test tests/*.test.ts
```
