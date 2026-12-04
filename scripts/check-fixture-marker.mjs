// Fixture-marker build check: proves the Electron renderer build carries no
// browser-mode fixture code (07 §2 row 14; 05 §5 "the packaged renderer bundle
// has no fixture marker string … That catches fixture code inlined into any
// chunk"). The packaged-app release assertion is 07 §4.2 step 10 and is not
// this script.
//
// Usage: node scripts/check-fixture-marker.mjs [--expect-present] <dir>
//   default           exit 0 when no file under <dir> contains the marker
//   --expect-present  exit 0 when at least one file does (the positive control
//                     on dist/browser, so the check cannot pass vacuously)
// Exit 1 when the expectation fails; exit 2 on a usage error, or a <dir> that
// is missing, not a directory, or holds no files — a missing or empty build
// never reads as "no fixture code".
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

// Must equal FIXTURE_MARKER in src/renderer/studio/fixture.ts byte for byte.
// The positive control on dist/browser fails if the two ever drift.
const MARKER = "studio-browser-fixture";

function usage(message) {
  console.error(`check-fixture-marker: ${message}`);
  console.error(
    "Usage: node scripts/check-fixture-marker.mjs [--expect-present] <dir>",
  );
  process.exit(2);
}

const args = process.argv.slice(2);
const expectPresent = args[0] === "--expect-present";
const rest = expectPresent ? args.slice(1) : args;
if (rest.length !== 1 || rest[0].startsWith("--")) {
  usage("expected exactly one directory argument");
}
const dir = rest[0];

let stats;
try {
  stats = statSync(dir);
} catch {
  usage(`'${dir}' does not exist`);
}
if (!stats.isDirectory()) {
  usage(`'${dir}' is not a directory`);
}

const files = readdirSync(dir, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile())
  .map((entry) => path.join(entry.parentPath, entry.name));
if (files.length === 0) {
  usage(`'${dir}' holds no files`);
}

const hits = files.filter((file) => readFileSync(file).includes(MARKER));
const mode = expectPresent ? "expect-present" : "expect-absent";

if (expectPresent) {
  if (hits.length === 0) {
    console.error(`no file under ${dir} contains the fixture marker`);
    process.exit(1);
  }
} else if (hits.length > 0) {
  console.error(`fixture marker "${MARKER}" found under ${dir}:`);
  for (const file of hits) {
    console.error(`  ${path.relative(process.cwd(), file)}`);
  }
  process.exit(1);
}

console.log(
  `check-fixture-marker: ok — ${dir}, ${mode}, ${files.length} file(s) scanned`,
);
