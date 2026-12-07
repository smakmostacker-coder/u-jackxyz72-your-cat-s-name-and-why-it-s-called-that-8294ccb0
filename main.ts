import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

// The entry: one line — the cat's name and the one incident behind it.
// Mayor earned his title the morning he knocked a full mug off the table,
// sat down in the spill, and blamed me for it with his eyes.
const LINE =
  "My cat's called Mayor because he knocked my coffee off the table, sat in the spill, and looked at me like I'd done it.";

const MAX_CHARS = 280;

function fail(message: string): never {
  throw new Error(`entry gate failed: ${message}`);
}

function main(): void {
  // Gate: 1-280 chars, exactly one line, no tabs/control/invisible chars,
  // no leading or trailing whitespace.
  if (LINE.length < 1 || LINE.length > MAX_CHARS) {
    fail(`line is ${LINE.length} characters, outside the 1-${MAX_CHARS} range`);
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

  // Write exactly the line, with no trailing newline, so the file holds
  // one line and nothing else.
  const outPath = process.env.OUTPUT_PATH ?? "/output/entry.txt";
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, LINE, "utf8");

  // Round-trip verify: what landed on disk is byte-for-byte the line.
  const written = readFileSync(outPath, "utf8");
  if (written !== LINE) {
    fail("round-trip check failed: file content does not match the line");
  }
}

main();
