"use client";
 
import { useMemo, useState, useSyncExternalStore } from "react";
import IntroCards from "@/components/IntroCards";
import { PuzzleBoard } from "@/components/Decipher";
import Matching from "@/components/Matching";
import FillBlank from "@/components/FillBlank";
import RecallTest from "@/components/RecallTest";
import Quiz from "@/components/Quiz";
import SentenceBuilder from "@/components/SentenceBuilder";
import CultureMoment from "@/components/CultureMoment";
import DialogueScene from "@/components/DialogueScene";
import Placement from "@/components/Placement";
import TopBar from "@/components/TopBar";
import { StageProvider } from "@/components/StageContext";
import { PUZZLES, wordsInOrder } from "@/lib/decipher";
import { makeBuilderItems, makeFillItems, makePairs, makeQuiz, makeSentenceFill, seededShuffle } from "@/lib/minigames";
import { isRight, type Chapter, type Line, type Sentence, type Term } from "@/lib/chapter";
import { load, store, type Start, type Tier } from "@/lib/save";
import daily from "./Daily.module.css";
 
type Beat =
  | { kind: "dialogue"; lines: Line[]; bg?: string }
  | { kind: "cards"; module: string; terms: Term[] }
  | { kind: "decipher"; module: string; ref: string }
  | { kind: "matching" | "fill"; module: string; terms: Term[] }
  | { kind: "quiz"; module: string; terms: Term[]; mode: "check" | "type" }
  | { kind: "culture"; module: string }
  | { kind: "sfill" | "build"; module: string; sentences: Sentence[] }
  | { kind: "moduleResult"; module: string }
  | { kind: "recall" }
  | { kind: "finale" }
  | { kind: "chapterResult" };
 
// only = a module id plays just that module. only = "test" plays the chapter test and final scene.
// No `only` plays the whole chapter. opening = include the opening dialogue.
function buildBeats(ch: Chapter, start: Start, only?: string, opening = true): Beat[] {
  const beats: Beat[] = [];
  if (opening && only !== "test") beats.push({ kind: "dialogue", lines: ch.opening[start] ?? ch.opening.house, bg: ch.bg });
 
  const mods = only === "test" ? [] : only ? ch.modules.filter((m) => m.id === only) : ch.modules;
  for (const m of mods) {
    const bg = m.bg ?? ch.bg;
    if (m.intro) beats.push({ kind: "dialogue", lines: m.intro, bg });
    // One bite-sized module: cards, a culture moment, a quick check, matching, (decipher),
    // grammar drills on short sentences, then typing the words yourself.
    for (const t of m.terms) beats.push({ kind: "cards", module: m.id, terms: [t] });
    if (m.culture) beats.push({ kind: "culture", module: m.id });
    beats.push({ kind: "quiz", module: m.id, terms: m.terms, mode: "check" });
    if (m.terms.length >= 2) beats.push({ kind: "matching", module: m.id, terms: m.terms });
    if (m.decipher) beats.push({ kind: "decipher", module: m.id, ref: m.decipher });
    if (makeFillItems(m.terms).length) beats.push({ kind: "fill", module: m.id, terms: m.terms });
    const sents = m.sentences ?? [];
    if (sents.some((x) => x.blank)) beats.push({ kind: "sfill", module: m.id, sentences: sents });
    if (sents.length) beats.push({ kind: "build", module: m.id, sentences: sents });
    beats.push({ kind: "quiz", module: m.id, terms: m.terms, mode: "type" });
    beats.push({ kind: "moduleResult", module: m.id });
    beats.push({ kind: "dialogue", lines: m.outro, bg });
  }
 
  if (!only || only === "test") {
    const all = ch.modules.flatMap((m) => m.terms);
    const mix = seededShuffle(all, 5).slice(0, 6);
    beats.push({ kind: "matching", module: "test", terms: mix });
    beats.push({ kind: "quiz", module: "test", terms: mix, mode: "check" });
    beats.push({ kind: "recall" }, { kind: "finale" }, { kind: "chapterResult" });
  }
  return beats;
}
 
const starsFor = (pct: number) => (pct >= 100 ? 3 : pct >= 70 ? 2 : 1);
const stars = (n: number) => "★".repeat(n) + "☆".repeat(3 - n);
const subscribe = () => () => {};
 
export default function ChapterPlayer({
  chapter,
  only,
  opening = true,
  onExit,
}: {
  chapter: Chapter;
  only?: string;
  opening?: boolean;
  onExit?: () => void;
}) {
  // undefined on the server, then the saved start (or null) in the browser
  const saved = useSyncExternalStore<Start | null | undefined>(
    subscribe,
    () => load().start ?? null,
    () => undefined,
  );
  const [chosen, setChosen] = useState<Start | null>(null);
  const start = chosen ?? saved ?? null;
  const [i, setI] = useState(0);
  const [tally, setTally] = useState<Record<string, { c: number; m: number }>>({});
  const [answers, setAnswers] = useState<Record<string, string>>({});
 
  const beats = useMemo(() => (start ? buildBeats(chapter, start, only, opening) : []), [chapter, start, only, opening]);
  const allTerms = chapter.modules.flatMap((m) => m.terms);
  // The words that appear in the finale scene are the ones tested at the end.
  const testTerms = chapter.finale.beats.flatMap((b) => allTerms.find((x) => x.id === b.term) ?? []);
  const score = testTerms.filter((t) => isRight(t, answers[t.id] ?? "")).length / testTerms.length;
  const tier: Tier = score >= 0.8 ? "high" : score >= 0.5 ? "mid" : "low";
 
  // At the last beat, "next" leaves the player and goes back to the chapter screen.
  const next = () => (i + 1 >= beats.length ? onExit?.() : setI((n) => n + 1));
  const record = (module: string, mistakes: number, correct: number) =>
    setTally((t) => ({ ...t, [module]: { c: (t[module]?.c ?? 0) + correct, m: (t[module]?.m ?? 0) + mistakes } }));
  const pctOf = (module: string) => {
    const t = tally[module];
    const total = t ? t.c + t.m : 0;
    return total ? Math.round((t.c / total) * 100) : 100;
  };
 
  function finaleLines(): Line[] {
    const sub = (s: string, t: Term) =>
      s.replace(/\{answer\}/g, answers[t.id]?.trim() || "…").replace(/\{correct\}/g, t.word);
    const lines = chapter.finale.beats.flatMap((b) => {
      const t = allTerms.find((x) => x.id === b.term);
      if (!t) return [];
      return (isRight(t, answers[t.id] ?? "") ? b.right : b.wrong).map((l) => ({ ...l, text: sub(l.text, t) }));
    });
    return [...lines, ...chapter.finale.endings[tier]];
  }
 
  // Keeps the best percent per module so replaying never lowers a score.
  function saveModule(id: string) {
    const s = load();
    const prev = s.chapters[chapter.id];
    const best = Math.max(pctOf(id), prev?.modules?.[id]?.pct ?? 0);
    store({
      ...s,
      chapters: {
        ...s.chapters,
        [chapter.id]: { ...prev, modules: { ...(prev?.modules ?? {}), [id]: { pct: best, stars: starsFor(best) } } },
      },
    });
  }
 
  function saveFinale() {
    const s = load();
    const prev = s.chapters[chapter.id];
    store({ ...s, chapters: { ...s.chapters, [chapter.id]: { ...prev, modules: prev?.modules ?? {}, score, tier } } });
  }
 
  if (saved === undefined) return null;
 
  if (!start) {
    return (
      <>
        <TopBar title={chapter.title} backHref="/story" onBack={onExit} />
        <StageProvider bg={chapter.bg}>
        <Placement
          onDone={(s) => {
            store({ ...load(), start: s });
            setChosen(s);
          }}
        />
        </StageProvider>
      </>
    );
  }
 
  const beat = beats[i];
  if (!beat) return null;
 
  if (beat.kind === "cards") {
    const m = chapter.modules.find((x) => x.id === beat.module)!;
    return <IntroCards key={i} title={m.title} cards={beat.terms} onDone={next} onExit={onExit} />;
  }
 
  let body: React.ReactNode = null;
 
  if (beat.kind === "dialogue") {
    body = <DialogueScene key={i} lines={beat.lines} bg={beat.bg} onDone={next} />;
  } else if (beat.kind === "decipher") {
    const puzzle = PUZZLES.find((p) => p.id === beat.ref);
    body = puzzle ? (
      <PuzzleBoard
        key={i}
        puzzle={puzzle}
        nextLabel="Continue"
        onNext={next}
        onSolved={(r) => record(beat.module, r.tries - 1 + r.hints, wordsInOrder(puzzle).length)}
      />
    ) : (
      <p>Missing puzzle: {beat.ref}</p>
    );
  } else if (beat.kind === "matching") {
    const count = makePairs(beat.terms, 8).length;
    body = <Matching key={i} pairs={makePairs(beat.terms, 8)} onDone={(n) => { record(beat.module, n, count); next(); }} />;
  } else if (beat.kind === "fill") {
    const items = makeFillItems(beat.terms);
    body = <FillBlank key={i} items={items} onDone={(n) => { record(beat.module, n, items.length); next(); }} />;
  } else if (beat.kind === "quiz") {
    const items = makeQuiz(beat.terms, allTerms, beat.mode, i);
    body = (
      <Quiz
        key={i}
        items={items}
        label={beat.mode === "type" ? "Type it" : "Quick check"}
        onDone={(n) => { record(beat.module, n, items.length); next(); }}
      />
    );
  } else if (beat.kind === "culture") {
    const m = chapter.modules.find((x) => x.id === beat.module)!;
    body = <CultureMoment key={i} culture={m.culture!} onDone={next} />;
  } else if (beat.kind === "sfill") {
    const items = makeSentenceFill(beat.sentences);
    body = <FillBlank key={i} items={items} onDone={(n) => { record(beat.module, n, items.length); next(); }} />;
  } else if (beat.kind === "build") {
    const items = makeBuilderItems(beat.sentences);
    body = <SentenceBuilder key={i} items={items} onDone={(n) => { record(beat.module, n, items.length); next(); }} />;
  } else if (beat.kind === "moduleResult") {
    const m = chapter.modules.find((x) => x.id === beat.module)!;
    const pct = pctOf(beat.module);
    body = (
      <div className={daily.done}>
        <div className={daily.doneEmoji}>{stars(starsFor(pct))}</div>
        <h1>{m.title} complete</h1>
        <p className={daily.doneStats}>{pct}% correct</p>
        <p>{pct === 100 ? "Perfect. Magaling!" : "You can replay this module any time."}</p>
        <div className={daily.doneActions}>
          <button type="button" className="login-btn login-btn-primary" onClick={() => { saveModule(m.id); next(); }}>
            Continue the story
          </button>
        </div>
      </div>
    );
  } else if (beat.kind === "recall") {
    body = <RecallTest key={i} terms={testTerms} onDone={(a) => { setAnswers(a); next(); }} />;
  } else if (beat.kind === "finale") {
    body = <DialogueScene key={i} lines={finaleLines()} bg={chapter.bg} onDone={() => { saveFinale(); next(); }} />;
  } else {
    const label = { high: "Lola understood you perfectly", mid: "Mostly understood", low: "Lots of confusion at the table" }[tier];
    body = (
      <div className={daily.done}>
        <h1>{label}</h1>
        <p className={daily.doneStats}>
          {testTerms.filter((t) => isRight(t, answers[t.id] ?? "")).length} of {testTerms.length} words right
        </p>
        <p>Saved. Your result carries into the next chapter.</p>
        <div className={daily.doneActions}>
          <button type="button" className="login-btn login-btn-primary" onClick={onExit}>
            Back to chapters
          </button>
        </div>
      </div>
    );
  }
 
  // Each module gets a fresh stage: its background, and Tambay's mood reset to neutral.
  const modId = "module" in beat ? beat.module : undefined;
  const stageBg = chapter.modules.find((m) => m.id === modId)?.bg ?? chapter.bg;
 
  return (
    <>
      <TopBar title={chapter.title} backHref="/story" onBack={onExit} />
      <StageProvider key={modId ?? "story"} bg={stageBg}>
        {body}
      </StageProvider>
    </>
  );
}
 