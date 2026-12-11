// Session-expired notice, rewritten to hurt: the owner is sent back to the
// login screen "for security", while the stranger abroad has already taken
// over the account's recovery email. One line, 1-199 characters.
//
// The program checks the line before writing it, then reads the file back
// and proves the bytes on disk are exactly the line it meant to write.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const LINE =
  "For your security, please log in again. The stranger abroad already changed your recovery email.";

const OUT = join(process.env.OUTPUT_DIR ?? "/output", "entry.txt");

function problems(text: string): string[] {
  const found: string[] = [];
  if (text.length < 1) found.push("empty line");
  if (text.length > 199) found.push(`too long: ${text.length} characters`);
  if (text.trim().length === 0) found.push("only whitespace");
  if (text !== text.trim()) found.push("leading or trailing whitespace");
  if (/[\n\r\t]/.test(text)) found.push("contains newline or tab");
  if (/[^\x20-\x7E]/.test(text)) found.push("non-printable character");
  if (/  /.test(text)) found.push("double space");
  return found;
}

const bad = problems(LINE);
if (bad.length > 0) {
  for (const item of bad) console.error(`gate fail: ${item}`);
  process.exit(1);
}
console.log(`line ok: ${LINE.length} characters, no padding, no control chars`);

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, LINE, "utf8");
console.log(`wrote ${LINE.length} characters to ${OUT}`);

const back = readFileSync(OUT, "utf8");
if (back !== LINE) {
  console.error("read-back fail: file on disk differs from the line");
  process.exit(1);
}
if (back.length < 1 || back.length > 199) {
  console.error(`read-back fail: file holds ${back.length} characters`);
  process.exit(1);
}
console.log(`read-back ok: ${back.length} characters, byte for byte the same line`);
