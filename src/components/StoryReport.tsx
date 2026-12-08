"use client";
 
import Image from "next/image";
import Reflection from "@/components/Reflection";
import { isRight, type Chapter, type Module, type Term } from "@/lib/chapter";
import type { ChapterResult } from "@/lib/save";
 
// Same look as the lessons' summary (LessonSummary): hero, stat cards, "Got it right" and "Review these" rows.
const headline = (pct: number) => (pct >= 100 ? "Perfect! Perpekto!" : pct >= 70 ? "Great job! Magaling!" : "Nice effort! Tuloy lang!");
const stars = (n: number) => "★".repeat(n) + "☆".repeat(3 - n);
 
export type Activity = { label: string; c: number; m: number };
 
// Shown at the end of each module.
export function ModuleReport({
  mod,
  pct,
  starCount,
  activities,
  onContinue,
  onReplay,
  onExit,
}: {
  mod: Module;
  pct: number;
  starCount: number;
  activities: Activity[];
  onContinue: () => void;
  onReplay: () => void;
  onExit?: () => void;
}) {
  const mistakes = activities.reduce((n, a) => n + a.m, 0);
  const best = mod.culture?.options.find((o) => o.good);
 
  return (
    <div>
      <div className="summary-hero">
        <Image src="/bird.png" alt="" width={96} height={96} />
        <h1>{headline(pct)}</h1>
        <p>You finished “{mod.title}”.</p>
      </div>
 
      <div className="stat-row">
        <div className="stat-card stat-green">
          <span>Correct</span>
          <strong>{pct}%</strong>
        </div>
        <div className="stat-card stat-yellow">
          <span>Mistakes</span>
          <strong>{mistakes}</strong>
        </div>
        <div className="stat-card stat-aqua">
          <span>Stars</span>
          <strong>{stars(starCount)}</strong>
        </div>
      </div>
 
      {activities.length > 0 && (
        <section>
          <h2 className="summary-title">How each activity went</h2>
          {activities.map((a) => (
            <div key={a.label} className={`summary-row ${a.m > 0 ? "bad" : ""}`}>
              <strong>{a.label}</strong>
              <small>
                {a.c} right · {a.m} mistake{a.m === 1 ? "" : "s"}
              </small>
            </div>
          ))}
        </section>
      )}
 
      <section>
        <h2 className="summary-title">{pct >= 100 ? "Words you learned" : "Review these words"}</h2>
        {mod.terms.map((t) => (
          <div key={t.id} className={`summary-row ${pct >= 100 ? "" : "bad"}`}>
            <strong>{t.word}</strong>
            <small>
              {t.phonetic} · {t.meaning}
            </small>
          </div>
        ))}
      </section>
 
      {mod.culture && (
        <section>
          <h2 className="summary-title">Culture note</h2>
          <div className="summary-row">
            <strong>{mod.culture.title}</strong>
            {best && <small>{best.why}</small>}
          </div>
        </section>
      )}
 
      <button type="button" className="login-btn login-btn-primary" onClick={onContinue}>
        Continue the story
      </button>
      <button type="button" className="login-btn login-btn-secondary" onClick={onReplay}>
        Replay this module
      </button>
      <button type="button" className="login-btn login-btn-yellow" onClick={onExit}>
        Back to chapters
      </button>
    </div>
  );
}
 
// Shown after the final scene.
export function ChapterReport({
  chapter,
  label,
  testTerms,
  answers,
  result,
  onReplay,
  onExit,
}: {
  chapter: Chapter;
  label: string;
  testTerms: Term[];
  answers: Record<string, string>;
  result?: ChapterResult;
  onReplay?: (moduleId: string) => void;
  onExit?: () => void;
}) {
  const right = testTerms.filter((t) => isRight(t, answers[t.id] ?? ""));
  const review = testTerms.filter((t) => !isRight(t, answers[t.id] ?? ""));
  const done = chapter.modules.flatMap((m) => {
    const r = result?.modules?.[m.id];
    return r ? [{ m, r }] : [];
  });
  const avg = done.length ? Math.round(done.reduce((n, x) => n + x.r.pct, 0) / done.length) : null;
  const starTotal = done.reduce((n, x) => n + x.r.stars, 0);
  const weakest = done.filter((x) => x.r.pct < 100).sort((a, b) => a.r.pct - b.r.pct)[0];
  const pct = testTerms.length ? Math.round((right.length / testTerms.length) * 100) : 100;
 
  return (
    <div>
      <div className="summary-hero">
        <Image src="/bird.png" alt="" width={96} height={96} />
        <h1>{label}</h1>
        <p>You finished “{chapter.title}”.</p>
      </div>
 
      <div className="stat-row">
        <div className="stat-card stat-green">
          <span>Final test</span>
          <strong>
            {right.length}/{testTerms.length}
          </strong>
        </div>
        <div className="stat-card stat-yellow">
          <span>Modules</span>
          <strong>{avg === null ? "–" : `${avg}%`}</strong>
        </div>
        <div className="stat-card stat-aqua">
          <span>Stars</span>
          <strong>
            {starTotal}/{chapter.modules.length * 3}
          </strong>
        </div>
      </div>
 
      {done.length > 0 && (
        <section>
          <h2 className="summary-title">Your modules</h2>
          {done.map(({ m, r }) => (
            <div key={m.id} className={`summary-row ${r.pct < 100 ? "bad" : ""}`}>
              <strong>{m.title}</strong>
              <small>
                {r.pct}% · {stars(r.stars)}
              </small>
            </div>
          ))}
        </section>
      )}
 
      {right.length > 0 && (
        <section>
          <h2 className="summary-title">Got it right</h2>
          {right.map((t) => (
            <div key={t.id} className="summary-row">
              <strong>{t.word}</strong>
              <small>{t.meaning}</small>
            </div>
          ))}
        </section>
      )}
 
      {review.length > 0 ? (
        <section>
          <h2 className="summary-title">Review these</h2>
          {review.map((t) => (
            <div key={t.id} className="summary-row bad">
              <small>{t.meaning}</small>
              <strong>{t.word}</strong>
              <small>You typed: {answers[t.id]?.trim() || "nothing"}</small>
            </div>
          ))}
        </section>
      ) : (
        <p className="summary-title">No mistakes. Walang mali!</p>
      )}
 
      <p className="summary-title">{headline(pct)}</p>
 
      <Reflection />
 
      {weakest && onReplay && (
        <button type="button" className="login-btn login-btn-secondary" onClick={() => onReplay(weakest.m.id)}>
          Replay “{weakest.m.title}”
        </button>
      )}
      <button type="button" className="login-btn login-btn-yellow" onClick={onExit}>
        Back to chapters
      </button>
    </div>
  );
}
