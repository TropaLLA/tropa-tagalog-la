"use client";
 
import { useState } from "react";
import { normalize } from "@/lib/lessons";
import { recordActivity } from "@/lib/progress";
import type { QuizItem } from "@/lib/minigames";
import s from "./Story.module.css";
 
const cx = (...c: (string | false)[]) => c.filter(Boolean).join(" ");
 
const QUESTION = {
  meaning: (p: string) => `What does “${p}” mean?`,
  picture: (p: string) => `Which one is “${p}”?`,
  word: (p: string) => `How do you say “${p}”?`,
  type: (p: string) => `Type “${p}” in Tagalog`,
};
 
// Short rounds of multiple choice (meaning, picture, word) or typing. Wrong answers count as mistakes.
export default function Quiz({
  items,
  label,
  onDone,
  doneLabel = "Continue",
}: {
  items: QuizItem[];
  label: string;
  onDone: (mistakes: number) => void;
  doneLabel?: string;
}) {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [tries, setTries] = useState(0); // wrong tries on this question
  const [mistakes, setMistakes] = useState(0);
  const [solved, setSolved] = useState(false);
  const [revealed, setRevealed] = useState(false);
 
  const item = items[index];
  const last = index === items.length - 1;
 
  if (!item) {
    return (
      <div className={s.wrap}>
        <button type="button" className="login-btn login-btn-primary" onClick={() => onDone(0)}>
          {doneLabel}
        </button>
      </div>
    );
  }
 
  function wrong() {
    setMistakes((m) => m + 1);
    setTries((t) => t + 1);
  }
 
  function choose(o: string) {
    if (solved) return;
    setPicked(o);
    if (item.answers.includes(o)) setSolved(true);
    else wrong();
  }
 
  // Typed answers get two tries, then the answer is shown so nobody gets stuck.
  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (solved || !input.trim()) return;
    if (item.answers.some((a) => normalize(a) === normalize(input))) {
      setSolved(true);
    } else {
      wrong();
      if (tries + 1 >= 2) {
        setRevealed(true);
        setSolved(true);
      }
    }
  }
 
  function next() {
    if (last) {
      recordActivity();
      onDone(mistakes);
      return;
    }
    setIndex(index + 1);
    setPicked(null);
    setInput("");
    setTries(0);
    setSolved(false);
    setRevealed(false);
  }
 
  return (
    <div className={s.wrap}>
      <p className={s.label}>
        {label} · {index + 1}/{items.length}
      </p>
 
      <div className={s.card}>
        {item.emoji && <div className={s.emoji}>{item.emoji}</div>}
        <div className={s.cardBody}>
          <p className={s.question}>{QUESTION[item.kind](item.prompt)}</p>
        </div>
      </div>
 
      {item.kind === "type" ? (
        <form className={s.typeRow} onSubmit={submit}>
          <input
            className={s.field}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type in Tagalog…"
            disabled={solved}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
          />
          <button type="submit" className="login-btn login-btn-yellow" disabled={solved || !input.trim()}>
            Check
          </button>
        </form>
      ) : (
        <div className={s.options}>
          {item.options.map((o) => (
            <button
              key={o}
              type="button"
              className={cx(
                s.chip,
                item.kind === "picture" && s.emojiChip,
                solved && item.answers.includes(o) && s.chipRight,
                picked === o && !item.answers.includes(o) && s.chipWrong,
              )}
              disabled={solved}
              onClick={() => choose(o)}
            >
              {o}
            </button>
          ))}
        </div>
      )}
 
      {!solved && tries > 0 && <div className={`${s.msg} ${s.msgBad}`}>Not quite. Try again.</div>}
      {solved && (
        <>
          <div className={`${s.msg} ${revealed ? s.msgBad : s.msgOk}`}>
            {revealed ? `It's “${item.answers[0]}”.` : "Magaling!"}
          </div>
          <button type="button" className="login-btn login-btn-primary" onClick={next}>
            {last ? doneLabel : "Next"}
          </button>
        </>
      )}
    </div>
  );
}
