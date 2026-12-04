// The One-Sentence Office Joke-Off — one original office-life joke.
// The program writes the joke to /output/entry.txt for the judge.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const JOKE =
  "I keep my camera off in meetings because my face has started live-captioning my real opinions.";

/**
 * Validate that `text` is exactly one sentence within the competition gate:
 * 1–199 characters (code points), not whitespace-only, ending in a single
 * sentence terminator, with no other terminator in the body.
 *
 * The body scan covers all three terminators (. ! ?) so a joke smuggling
 * a second sentence behind "!" or "?" is rejected, not just a second ".".
 * Abbreviations such as "e.g.", "i.e.", "Mr." or "Dr." are rejected
 * explicitly: their internal periods would otherwise read as sentence
 * breaks to a judge counting sentences naively, and this entry needs
 * none of them.
 */
function validateJoke(text: string): void {
  if (text.trim().length === 0) {
    throw new Error("JOKE is empty or whitespace-only");
  }

  const charCount = [...text].length;
  if (charCount < 1 || charCount > 199) {
    throw new Error(`JOKE is ${charCount} characters, outside the 1-199 gate`);
  }

  if (text !== text.trim()) {
    throw new Error("JOKE must not have leading or trailing whitespace");
  }

  const finalChar = text.charAt(text.length - 1);
  if (finalChar !== "." && finalChar !== "!" && finalChar !== "?") {
    throw new Error("JOKE must end with a sentence terminator (. ! or ?)");
  }

  const body = text.slice(0, -1);

  // Ellipsis would hide extra sentence breaks behind repeated periods.
  if (body.includes("...") || body.includes("…")) {
    throw new Error("JOKE must not contain an ellipsis");
  }

  // Abbreviations whose periods masquerade as sentence breaks.
  const abbreviationPattern =
    /\b(?:e\.g|i\.e|etc|Mr|Mrs|Ms|Dr|Prof|Sr|Jr|vs|approx|appt|dept)\./i;
  if (abbreviationPattern.test(text)) {
    throw new Error("JOKE must not contain abbreviations with periods");
  }

  // Exactly one sentence: no terminator anywhere before the final one.
  const strayTerminator = body.search(/[.!?]/);
  if (strayTerminator !== -1) {
    throw new Error(
      `JOKE has a sentence terminator at position ${strayTerminator}, ` +
        "so it is more than one sentence",
    );
  }
}

function writeEntry(text: string): void {
  const outputDir: string = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outputDir, { recursive: true });
  writeFileSync(join(outputDir, "entry.txt"), text, "utf8");
  process.stdout.write(text);
}

function main(): void {
  validateJoke(JOKE);
  writeEntry(JOKE);
}

main();
