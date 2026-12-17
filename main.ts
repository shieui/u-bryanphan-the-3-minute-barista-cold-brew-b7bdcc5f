// The 3-Minute Barista Cold Brew Concentrate Formula.
// Writes one cold brew concentrate recipe to /output/entry.txt: exact
// grams of coffee and water (150g to 900g, a 1:6 concentrate), an
// extra-coarse grind cue, a 16-hour steep, a 1:1.5 dilution, and the
// pro secret that keeps bitterness out (never press the grounds, which
// forces bitter fines through the filter).
// Pure Node.js standard library only: no network, no external binaries,
// no child processes. Deterministic: the same recipe every run.
//
// Before writing, the recipe is checked against the competition's gate
// (UTF-8 text, 1 to 180 characters) and the brief (exact grams, grind,
// steep time, dilution ratio and one anti-bitterness secret must all be
// present, in brewing order). A recipe that fails any check is refused,
// so an invalid entry can never be produced by accident.

import { chmodSync, mkdirSync, writeFileSync } from "node:fs";

const recipe =
  "150g extra-coarse coffee (breadcrumb-size) + 900g cold water; stir, cover, steep 16h at room temp, paper-strain. Dilute 1:1.5 with water/ice. Secret: never press grounds.";

const MAX_LENGTH = 180;
const OUTPUT_PATH = "/output/entry.txt";

function fail(reason: string): never {
  console.error(`error: recipe rejected: ${reason}`);
  process.exit(1);
}

function validate(text: string): void {
  if (text.trim().length === 0) fail("recipe is empty or only whitespace");
  if (text !== text.trim()) fail("recipe must not start or end with whitespace");
  if (text.length > MAX_LENGTH) {
    fail(`recipe is ${text.length} characters, over the ${MAX_LENGTH} limit`);
  }
  if (!/\d+g .*coffee/.test(text)) fail("recipe must give exact grams of coffee");
  if (!/\d+g cold water/.test(text)) fail("recipe must give exact grams of water");
  if (!/coarse/.test(text)) fail("recipe must give a grind cue");
  if (!/steep \d+h/.test(text)) fail("recipe must give an exact steep time");
  if (!/[Dd]ilute 1:[\d.]+/.test(text)) fail("recipe must give a dilution ratio");
  if (!/Secret:/.test(text)) fail("recipe must give one pro secret");
  // Steps in brewing order: dose, steep, strain, dilute, secret last.
  const order = ["coffee", "steep", "strain", "Dilute", "Secret:"];
  const positions = order.map((step) => text.indexOf(step));
  for (let i = 1; i < positions.length; i++) {
    if (positions[i] <= positions[i - 1]) {
      fail(`recipe steps out of order at "${order[i]}"`);
    }
  }
}

function writeEntry(text: string): void {
  mkdirSync("/output", { recursive: true });
  writeFileSync(OUTPUT_PATH, text, "utf8");
  // The grader reads the file as another user: make it world-readable.
  // Only the file this program created is chmodded, never /output itself.
  chmodSync(OUTPUT_PATH, 0o644);
}

validate(recipe);
writeEntry(recipe);
