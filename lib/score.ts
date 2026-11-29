export interface ScoreInput {
  name: string;
  title: string;
  description: string;
  triggers: string[];
  should_trigger: string[];
  should_not_trigger: string[];
}

export interface Match {
  name: string;
  title: string;
  score: number;
  /** Trigger phrases and example prompts that pulled the score up. */
  matched: string[];
  /** Description words shared with the request. */
  words: string[];
  /** The closest should-not-trigger example, when it pulled the score down. */
  nearMiss: string | null;
}

const STOP = new Set(
  "a an and are as at be but by can do does for from has have how i if in into is it its me my of on or our so that the their them then there these this to us was we what when which will with you your just please can't don't i'm it's".split(
    " ",
  ),
);

function stem(w: string): string {
  if (w.length > 5 && w.endsWith("ing")) return w.slice(0, -3);
  if (w.length > 4 && w.endsWith("ed")) return w.slice(0, -2);
  if (w.length > 3 && w.endsWith("es") && !w.endsWith("ses")) return w.slice(0, -2);
  if (w.length >= 3 && w.endsWith("s") && !w.endsWith("ss")) return w.slice(0, -1);
  return w;
}

export function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/[^a-z0-9/'+.-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function tokens(text: string): string[] {
  return normalize(text)
    .split(" ")
    .map((w) => w.replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, ""))
    .filter((w) => w && !STOP.has(w))
    .map(stem);
}

/** Share of the example's words that appear in the request. */
function coverage(query: Set<string>, example: string[]): number {
  if (!example.length) return 0;
  const uniq = new Set(example);
  let hit = 0;
  for (const w of uniq) if (query.has(w)) hit++;
  return hit / uniq.size;
}

/** Overlap weighted toward both sides, so a long example needs more than one shared word. */
function similarity(query: Set<string>, example: string[]): number {
  const uniq = new Set(example);
  if (!uniq.size || !query.size) return 0;
  let hit = 0;
  for (const w of uniq) if (query.has(w)) hit++;
  return (2 * hit) / (uniq.size + query.size);
}

/**
 * A heuristic preview of which skill a request would load: trigger phrases and the
 * skill's own should-trigger examples raise the score, its should-not-trigger near
 * misses lower it. It is not the agent's real selection.
 */
export function scoreSkill(request: string, skill: ScoreInput): Match {
  const q = normalize(request);
  const qt = new Set(tokens(request));
  let score = 0;
  const matched: string[] = [];

  if (!qt.size) return { name: skill.name, title: skill.title, score: 0, matched, words: [], nearMiss: null };

  const nameHit = q.includes(skill.name) || (skill.title.length > 3 && q.includes(skill.title.toLowerCase()));
  if (nameHit) {
    score += 6;
    matched.push(skill.name);
  }

  for (const t of skill.triggers) {
    const nt = normalize(t);
    if (nt && q.includes(nt)) {
      score += 6;
      matched.push(t);
      continue;
    }
    const tt = tokens(t);
    const c = coverage(qt, tt);
    if (tt.length >= 2 && c >= 0.6) {
      score += 4 * c;
      matched.push(t);
    }
  }

  let bestPos = 0;
  let bestPosText = "";
  for (const ex of skill.should_trigger) {
    const s = similarity(qt, tokens(ex));
    if (s > bestPos) [bestPos, bestPosText] = [s, ex];
  }
  if (bestPos >= 0.25) {
    score += 8 * bestPos;
    if (!matched.includes(bestPosText)) matched.push(bestPosText);
  }

  let bestNeg = 0;
  let bestNegText = "";
  for (const ex of skill.should_not_trigger) {
    const s = similarity(qt, tokens(ex));
    if (s > bestNeg) [bestNeg, bestNegText] = [s, ex];
  }
  let nearMiss: string | null = null;
  if (bestNeg >= 0.4 && bestNeg > bestPos) {
    score -= 8 * bestNeg;
    nearMiss = bestNegText;
  }

  const desc = new Set(tokens(skill.description));
  const words = [...qt].filter((w) => w.length > 2 && desc.has(w));
  score += Math.min(words.length, 4) * 0.75;

  return {
    name: skill.name,
    title: skill.title,
    score: Math.round(Math.max(score, 0) * 10) / 10,
    matched: matched.slice(0, 4),
    words: words.slice(0, 6),
    nearMiss,
  };
}

export function rankSkills(request: string, skills: ScoreInput[]): Match[] {
  return skills
    .map((s) => scoreSkill(request, s))
    .filter((m) => m.score >= 1)
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
}

/** Rough confidence band for display. */
export function band(score: number): "strong" | "likely" | "weak" {
  if (score >= 8) return "strong";
  if (score >= 4) return "likely";
  return "weak";
}
