"use client";
 
import { useState } from "react";
import type { Term } from "@/lib/chapter";
import s from "./Story.module.css";
 
// The decipher idea in reverse: see the English, type the Tagalog.
// No right/wrong feedback here. The answers play out in the final scene.
export default function RecallTest({
  terms,
  onDone,
}: {
  terms: Term[];
  onDone: (answers: Record<string, string>) => void;
}) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const complete = terms.every((t) => (answers[t.id] ?? "").trim());
 
  return (
    <div className={s.wrap}>
      <h1 className={s.title}>Final check</h1>
      <p className={s.hint}>Type the Tagalog for each word. You&apos;ll see how you did in the story.</p>
 
      {terms.map((t) => (
        <div key={t.id} className={s.card}>
          <div className={s.emoji}>{t.emoji}</div>
          <div className={s.cardBody}>
            <label className={s.prompt} htmlFor={`recall-${t.id}`}>
              {t.meaning}
            </label>
            <input
              id={`recall-${t.id}`}
              className={s.field}
              value={answers[t.id] ?? ""}
              onChange={(e) => setAnswers({ ...answers, [t.id]: e.target.value })}
              placeholder="Type in Tagalog…"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
            />
          </div>
        </div>
      ))}
 
      <button type="button" className="login-btn login-btn-primary" disabled={!complete} onClick={() => onDone(answers)}>
        Start the scene
      </button>
    </div>
  );
}
