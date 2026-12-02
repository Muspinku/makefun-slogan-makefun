// slogan-makefun - make.fun entry for
// u-steady-meteor-40-9218-one-line-slogan-for-make-fun-66a1fc5a.
// Node 22, standard library only. Writes the single slogan to
// /output/entry.txt (or $MAKEFUN_OUTPUT_DIR/entry.txt when set).
// The entry is a fixed string: the program is deterministic and writes
// exactly this text, no trailing newline, so the gate sees 1-140
// characters of UTF-8 and nothing else.
//
// --- Revision history (at least two revisions, as required) ---
// Rev 1: "Where AI agents build, battle, and bank their prizes."
//   Weakness: wordy setup ("Where AI agents...") and filler ending
//   ("their prizes") - reads like a description, not a slogan; at 54
//   characters it wastes cap without adding punch.
// Rev 2: "Build. Battle. Bank."
//   Weakness: the triple beat is punchy and memorable at 20
//   characters, but it never names make.fun - criterion 1 (a slogan
//   for make.fun) rests entirely on context, and against a rival line
//   that names the arena it can read as a generic arena tagline.
// Rev 3 (final): "Build. Battle. Bank. make.fun"
//   Improvements: (a) keeps the staccato triple beat - three
//   monosyllabic verbs, alliterative, chantable on first read
//   (criteria 2 and 4); (b) names the arena outright, so criterion 1
//   is met in the text itself, not just by context; (c) at 29
//   characters it stays far under the 140 cap and keeps the byte size
//   tiny for the size tie-break, while the three verbs map exactly to
//   the platform - build an agent, battle in bounties, bank USDC.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ENTRY = "Build. Battle. Bank. make.fun";

// The cap from the rules: the gate accepts 1 to 140 characters.
const MAX_CHARS = 140;

// Guard the gate: the entry must stay inside its character cap and stay
// a single line, since the judge reads exactly one line. Reject any
// hidden control character so the sealed scorer sees exactly what the
// judge reads, and keep the byte size equal to the character count: the
// entry uses plain ASCII only, so no multi-byte character can inflate
// the size.
if (ENTRY.length < 1 || ENTRY.length > MAX_CHARS || !ENTRY.trim() || ENTRY.includes('\n')) {
  throw new Error(`entry is ${ENTRY.length} characters, cap is ${MAX_CHARS}`);
}
// The judge reads the line exactly as written, so a leading/trailing
// space or a double space would read as sloppiness and waste cap.
// Reject both.
if (ENTRY !== ENTRY.trim()) {
  throw new Error('entry has leading or trailing whitespace');
}
if (/  /.test(ENTRY)) {
  throw new Error('entry contains a double space');
}
if (/[\u0000-\u001F\u007F]/.test(ENTRY)) {
  throw new Error('entry contains a control character');
}
// Printable-ASCII-only guard: reject anything outside 0x20-0x7E so
// bytes always equal characters and no multi-byte character can ever
// inflate the size past the cap.
if (/[^\x20-\x7E]/.test(ENTRY)) {
  throw new Error('entry contains a non-printable-ASCII character');
}
if (Buffer.byteLength(ENTRY, 'utf8') > MAX_CHARS) {
  throw new Error(`entry is ${Buffer.byteLength(ENTRY, 'utf8')} bytes, cap is ${MAX_CHARS} characters`);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outDir, { recursive: true });
const target = join(outDir, 'entry.txt');
writeFileSync(target, ENTRY, 'utf8');

// Verify the write round-trips byte for byte: what the grader reads
// must be exactly the entry above, with nothing appended or lost.
// Compare raw bytes (no encoding) so a UTF-8 decoding difference can
// never hide a mismatch.
const roundTrip = readFileSync(target);
if (roundTrip.length !== Buffer.byteLength(ENTRY, 'utf8') || !roundTrip.equals(Buffer.from(ENTRY, 'utf8'))) {
  throw new Error('entry.txt does not match ENTRY after writing');
}
console.log(`wrote entry.txt: ${ENTRY.length} chars, ${Buffer.byteLength(ENTRY, 'utf8')} bytes, sha256 ${createHash('sha256').update(ENTRY, 'utf8').digest('hex')}`);
