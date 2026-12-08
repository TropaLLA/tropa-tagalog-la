import type { IntroCard } from "@/lib/lessons";
import type { Sentence, Term } from "@/lib/chapter";
 
export type Pair = { id: string; left: string; right: string };
export type FillItem = {
  id: string;
  before: string;
  after: string; // starts with the punctuation that followed the blank, if any
  answer: string;
  options: string[];
  translation: string;
};
 
// Same order every time for the same seed, so nothing random happens while rendering.
export function seededShuffle<T>(arr: T[], seed: number): T[] {
  const a = [...arr];
  let s = seed * 9301 + 49297;
  for (let i = a.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = s % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
 
const strip = (w: string) => w.replace(/[.,!?]/g, "");
 
// Matching: Tagalog on the left, English on the right.
export function makePairs(cards: IntroCard[], max = 5): Pair[] {
  return cards.slice(0, max).map((c, i) => ({ id: String(i), left: c.word, right: c.meaning }));
}
 
// Fill in the blank: blanks the longest word of each sentence-style card
// (3+ words) and uses other words from the lesson as wrong options.
export function makeFillItems(cards: IntroCard[]): FillItem[] {
  const pool = [...new Set(cards.flatMap((c) => c.word.split(/\s+/).map(strip).filter((w) => w.length > 3)))];
  return cards
    .filter((c) => c.word.split(/\s+/).length >= 3)
    .map((c, i) => {
      const tokens = c.word.split(/\s+/);
      const k = tokens.reduce((best, t, j) => (strip(t).length > strip(tokens[best]).length ? j : best), 0);
      const answer = strip(tokens[k]);
      const punct = tokens[k].slice(answer.length);
      const rest = tokens.slice(k + 1).join(" ");
      const wrong = seededShuffle(
        pool.filter((w) => w.toLowerCase() !== answer.toLowerCase()),
        i + 3,
      ).slice(0, 2);
      return {
        id: String(i),
        before: tokens.slice(0, k).join(" "),
        after: punct + (rest ? " " + rest : ""),
        answer,
        options: seededShuffle([answer, ...wrong], i + 11),
        translation: c.meaning,
      };
    });
}
 
export type QuizItem = {
  id: string;
  kind: "meaning" | "word" | "picture" | "listen" | "type";
  prompt: string; // the Tagalog word (meaning, picture), the English (word, type)
  emoji?: string;
  options: string[]; // empty for typed questions
  answers: string[]; // the right option, or every accepted spelling for typed questions
};
 
// "check": one multiple-choice question per term, rotating listen -> picture -> meaning -> word.
// "type": the English and picture are shown, the learner types the Tagalog.
export function makeQuiz(terms: Term[], pool: Term[], mode: "check" | "type", seed = 1): QuizItem[] {
  return terms.map((t, i): QuizItem => {
    if (mode === "type") {
      return { id: t.id, kind: "type", prompt: t.meaning, emoji: t.emoji, options: [], answers: [t.word, ...(t.alts ?? [])] };
    }
    const wanted = (["listen", "picture", "meaning", "word"] as const)[i % 4];
    const kind = wanted === "picture" && !t.emoji ? "word" : wanted;
    const get = (x: Term) =>
      kind === "meaning" || kind === "listen" ? x.meaning : kind === "picture" ? (x.emoji ?? "") : x.word;
    const others = seededShuffle(pool.filter((p) => p.id !== t.id), seed + i);
    const right = get(t);
    const wrong = [...new Set(others.map(get))].filter((v) => v && v !== right).slice(0, 2);
    return {
      id: t.id,
      kind,
      prompt: kind === "word" ? t.meaning : t.word,
      options: seededShuffle([right, ...wrong], seed + i + 7),
      answers: [right],
    };
  });
}
 
// Grammar words learners tend to mix up. A fill-in-the-blank on one of them offers these as wrong answers.
const GRAMMAR = ["po", "opo", "ang", "ng", "sa", "si", "ni", "na", "ko", "mo"];
const CONFUSED_WITH: Record<string, string[]> = {
  po: ["opo", "ng"],
  ang: ["ng", "sa"],
  ng: ["sa", "na"],
  si: ["ni", "sa"],
  ni: ["si", "sa"],
  ko: ["mo", "ka"],
};
 
// Fill in the blank on the grammar word of each sentence that has a `blank`.
export function makeSentenceFill(sentences: Sentence[]): FillItem[] {
  return sentences.flatMap((s, i) => {
    if (!s.blank) return [];
    const tokens = s.tl.split(/\s+/);
    const k = tokens.findIndex((t) => strip(t).toLowerCase() === s.blank!.toLowerCase());
    if (k < 0) return [];
    const answer = strip(tokens[k]);
    const punct = tokens[k].slice(answer.length);
    const rest = tokens.slice(k + 1).join(" ");
    const wrong = (CONFUSED_WITH[answer.toLowerCase()] ?? GRAMMAR.filter((g) => g !== answer.toLowerCase())).slice(0, 2);
    return [
      {
        id: String(i),
        before: tokens.slice(0, k).join(" "),
        after: punct + (rest ? " " + rest : ""),
        answer,
        options: seededShuffle([answer, ...wrong], i + 11),
        translation: s.en,
      },
    ];
  });
}
 
export type BuilderItem = { id: string; en: string; words: string[]; tiles: string[] };
 
// Sentence building: the words of the sentence plus two extra grammar words to avoid.
export function makeBuilderItems(sentences: Sentence[]): BuilderItem[] {
  return sentences.map((s, i) => {
    const words = s.tl.replace(/[.,!?]/g, "").split(/\s+/).filter(Boolean);
    const lower = words.map((w) => w.toLowerCase());
    const extra = seededShuffle(GRAMMAR.filter((g) => !lower.includes(g)), i + 5).slice(0, 2);
    return { id: String(i), en: s.en, words, tiles: seededShuffle([...words, ...extra], i + 9) };
  });
}
