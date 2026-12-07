import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

// The entry: one line — the cat's name and the one incident behind it.
// Mayor earned his title the morning he knocked my coffee over, sat in
// the spill, and waited for my apology like a small official.
const LINE =
  "My cat's called Mayor because he knocked my coffee over, sat in the spill, and waited for my apology.";

const MAX_CHARS = 280;

function fail(message: string): never {
  throw new Error(`entry gate failed: ${message}`);
}

function main(): void {
  // Gate: 1-280 characters, exactly one line, no tabs/control/invisible
  // chars, no leading or trailing whitespace, exactly one sentence.
  // Length is counted in Unicode code points, not UTF-16 units, so an
  // astral character counts once — the same way the house gate counts
  // the text it reads.
  const charCount = [...LINE].length;
  if (charCount < 1 || charCount > MAX_CHARS) {
    fail(`line is ${charCount} characters, outside the 1-${MAX_CHARS} range`);
  }
  if (LINE.includes("\n") || LINE.includes("\r")) {
    fail("line must be a single line");
  }
  if (LINE.trim() !== LINE) {
    fail("line must not start or end with whitespace");
  }
  for (const ch of LINE) {
    const code = ch.codePointAt(0) as number;
    if (code < 0x20 || code === 0x7f) {
      fail(`line contains a control character (U+${code.toString(16).padStart(4, "0")})`);
    }
    if (code === 0x200b || code === 0xfeff || (code >= 0x202a && code <= 0x202e)) {
      fail(`line contains an invisible character (U+${code.toString(16).padStart(4, "0")})`);
    }
  }
  if (LINE.trim().length === 0) {
    fail("line must not be only whitespace");
  }
  // One sentence: exactly one sentence terminator, and it closes the line.
  const terminators = [...LINE].filter((ch) => ch === "." || ch === "!" || ch === "?");
  if (terminators.length !== 1 || !/[.!?]$/.test(LINE)) {
    fail("line must be exactly one sentence");
  }

  // Write exactly the line, with no trailing newline, so the file holds
  // one line and nothing else.
  const outPath = process.env.OUTPUT_PATH ?? "/output/entry.txt";
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, LINE, "utf8");

  // Round-trip verify: what landed on disk is byte-for-byte the line.
  // Compared as raw bytes, not decoded text, so a stray newline or a
  // re-encoded character cannot slip through a lossy decode.
  const written = readFileSync(outPath);
  const expected = Buffer.from(LINE, "utf8");
  if (!written.equals(expected)) {
    fail("round-trip check failed: file bytes do not match the line");
  }
  if (written.length !== expected.length) {
    fail(`round-trip check failed: file is ${written.length} bytes, expected ${expected.length}`);
  }
}

main();
