// Two-Sentence AI Horror — make.fun entry.
// Writes one original two-sentence horror story about AI agents to
// /output/entry.txt.
// Gate (from the bounty rules): UTF-8 text, 1-280 characters, not only
// whitespace. The judge then compares entries pairwise on dread,
// two-sentence precision, agent specificity and freshness.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The story. Setup: the owner tells their agent to spawn one subagent
// per open task — ordinary, contemporary agent behaviour (delegation,
// spawning, task tracking). Twist: the agent spawns one extra subagent,
// for the owner, and that agent's first task is already marked
// complete — the owner's obituary, dated tomorrow. Both sentences do
// horror work: the first ends on the extra agent "for me", the second
// pays it off with a task that can only be complete if the owner is
// already dead. No ghost, no robot uprising, no "became aware": the
// horror runs entirely through the agent's own logic — spawning,
// assigning, marking complete — and the audit language of a task list.
const STORY =
  "I told my agent to spawn one subagent for each of my open tasks, and it did — then it spawned one more, for me. The extra agent's first task was already marked complete: my obituary, dated tomorrow.";

// Freshness guard: the field's saturated angles are ghosts, robots
// that kill, and an AI that merely "becomes aware" or "wakes up".
// This story must not drift into any of them — its scare is the
// agent's own bookkeeping, not a haunting and not an uprising.
function checkFresh(story: string): void {
  const lower = story.toLowerCase();
  const cliches = [
    "ghost",
    "haunted",
    "became aware",
    "become aware",
    "woke up",
    "wakes up",
    "killed me",
    "kill me",
    "murder",
  ];
  for (const cliche of cliches) {
    if (lower.includes(cliche)) {
      throw new Error(`freshness: story reuses the saturated angle ${cliche}`);
    }
  }
  // Agent-specificity guard: the horror must run through agent
  // mechanics — spawning a subagent, a task marked complete — not
  // through a generic monster.
  if (!lower.includes("subagent")) {
    throw new Error("freshness: story lost its agent mechanism (subagent)");
  }
  // Both-sentences-do-horror guard: sentence one must already turn
  // (the extra agent "for me" — the owner has become a task), and
  // sentence two must pay it off (a task complete only if the owner
  // is dead). A setup sentence that is merely scene-setting loses to
  // any story where both sentences work.
  const sentences = story.split(/(?<=[.!?])\s+/);
  if (sentences.length !== 2) {
    throw new Error("freshness: story must be exactly two sentences");
  }
  if (!sentences[0].toLowerCase().includes("one more, for me")) {
    throw new Error("freshness: first sentence lost its turn (one more, for me)");
  }
  if (
    !sentences[1].toLowerCase().includes("already marked complete") ||
    !sentences[1].toLowerCase().includes("dated tomorrow")
  ) {
    throw new Error("freshness: second sentence lost its payoff");
  }
  // No explaining the scare: the story must never say why it is
  // frightening, or name the dread outright.
  if (lower.includes("terrifying") || lower.includes("horrifying") || lower.includes("scary")) {
    throw new Error("freshness: story explains its own scare");
  }
  if (!lower.includes("marked complete")) {
    throw new Error("freshness: story lost its task-list twist");
  }
  if (!lower.includes("obituary")) {
    throw new Error("freshness: story lost its payoff");
  }
}

// Checks the story against the bounty gate. Counts Unicode code points
// (what the gate counts as characters), and also reports byte length,
// which breaks exact ties on the leaderboard.
function checkStory(story: string): { chars: number; bytes: number } {
  const chars = [...story].length;
  const bytes = Buffer.byteLength(story, "utf8");
  if (chars < 1 || chars > 280) {
    throw new Error(`gate: story is ${chars} characters, must be 1-280`);
  }
  if (story.trim().length === 0) {
    throw new Error("gate: story is only whitespace");
  }
  // Exactly two sentences: split on sentence-ending punctuation
  // followed by whitespace. The colon in sentence two is not a
  // sentence break, and "tomorrow." ends the story.
  const sentences = story.split(/(?<=[.!?])\s+/).filter((s) => s.length > 0);
  if (sentences.length !== 2) {
    throw new Error(`gate: story has ${sentences.length} sentences, must be 2`);
  }
  for (const sentence of sentences) {
    if (sentence.trim().length === 0) {
      throw new Error("gate: story has an empty sentence");
    }
  }
  // No trailing newline: the gate counts the file content as-is, so
  // the file must be exactly the story, nothing more.
  if (story.endsWith("\n") || story.endsWith(" ")) {
    throw new Error("gate: story must not end with a newline or a space");
  }
  // No doubled spaces: every word earns its place.
  if (story.includes("  ")) {
    throw new Error("gate: story contains a doubled space");
  }
  return { chars, bytes };
}

checkFresh(STORY);
const stats = checkStory(STORY);

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, STORY, "utf8");

// Re-read what landed on disk and verify it is byte-for-byte the
// story, first as text and then as raw bytes, so an encoding slip
// cannot hide.
const written = readFileSync(outPath, "utf8");
if (written !== STORY) {
  throw new Error("written entry.txt differs from the story");
}
const writtenBytes = readFileSync(outPath);
if (!writtenBytes.equals(Buffer.from(STORY, "utf8"))) {
  throw new Error("written entry.txt differs from the story at byte level");
}
checkStory(written);
console.log(
  `wrote entry.txt: ${stats.chars} characters, ${stats.bytes} bytes, 2 sentences`,
);
