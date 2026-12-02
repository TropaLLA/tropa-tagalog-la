"use client";
 
import { useMemo, useState } from "react";
import { seededShuffle, type Pair } from "@/lib/minigames";
import { recordActivity } from "@/lib/progress";
import s from "./Story.module.css";
 
const cx = (...c: (string | false)[]) => c.filter(Boolean).join(" ");
 
// Tap a Tagalog phrase, then tap its meaning. Wrong taps flash red and count as mistakes.
export default function Matching({
  pairs,
  onDone,
  doneLabel = "Continue",
}: {
  pairs: Pair[];
  onDone: (mistakes: number) => void;
  doneLabel?: string;
}) {
  const rights = useMemo(() => seededShuffle(pairs, 7), [pairs]);
  const [left, setLeft] = useState<string | null>(null);
  const [matched, setMatched] = useState<string[]>([]);
  const [wrong, setWrong] = useState<string | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const finished = matched.length === pairs.length;
 
  function pickRight(id: string) {
    if (!left || matched.includes(id)) return;
    if (left === id) {
      const next = [...matched, id];
      setMatched(next);
      setLeft(null);
      if (next.length === pairs.length) recordActivity();
    } else {
      setMistakes((m) => m + 1);
      setWrong(id);
      setTimeout(() => setWrong(null), 500);
    }
  }
 
  return (
    <div className={s.wrap}>
      <h1 className={s.title}>Match the phrases</h1>
      <p className={s.hint}>Tap a phrase, then tap its meaning.</p>
 
      <div className={s.cols}>
        <div className={s.col}>
          {pairs.map((p) => (
            <button
              key={p.id}
              type="button"
              className={cx(s.chip, left === p.id && s.chipSelected, matched.includes(p.id) && s.chipDone)}
              disabled={matched.includes(p.id)}
              onClick={() => setLeft(p.id)}
            >
              {p.left}
            </button>
          ))}
        </div>
        <div className={s.col}>
          {rights.map((p) => (
            <button
              key={p.id}
              type="button"
              className={cx(s.chip, matched.includes(p.id) && s.chipDone, wrong === p.id && s.chipWrong)}
              disabled={matched.includes(p.id)}
              onClick={() => pickRight(p.id)}
            >
              {p.right}
            </button>
          ))}
        </div>
      </div>
 
      {finished && (
        <>
          <div className={`${s.msg} ${s.msgOk}`}>
            Magaling! {mistakes === 0 ? "No mistakes." : `${mistakes} mistake${mistakes === 1 ? "" : "s"}.`}
          </div>
          <button type="button" className="login-btn login-btn-primary" onClick={() => onDone(mistakes)}>
            {doneLabel}
          </button>
        </>
      )}
    </div>
  );
}
