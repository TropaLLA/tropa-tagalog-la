"use client";
 
import { useState } from "react";
import type { FillItem } from "@/lib/minigames";
import TambayWindow, { type SayLine } from "@/components/TambayWindow";
import { useReact } from "@/components/StageContext";
import { recordActivity } from "@/lib/progress";
import s from "./Story.module.css";
 
const cx = (...c: (string | false)[]) => c.filter(Boolean).join(" ");
 
// One sentence at a time with a missing word. Tap the right option to move on.
export default function FillBlank({
  items,
  onDone,
  doneLabel = "Continue",
}: {
  items: FillItem[];
  onDone: (mistakes: number) => void;
  doneLabel?: string;
}) {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const react = useReact();
 
  const item = items[index];
  const solved = picked !== null && picked === item?.answer;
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
 
  function choose(option: string) {
    if (solved) return;
    setPicked(option);
    const right = option === item.answer;
    if (!right) setMistakes((m) => m + 1);
    react(right);
  }
 
  function next() {
    if (last) {
      recordActivity();
      onDone(mistakes);
    } else {
      setIndex(index + 1);
      setPicked(null);
    }
  }
 
  const says: SayLine[] = [
    { text: `Fill in the blank: “${item.translation}”` },
    ...(solved
      ? [{ text: "Magaling!", tone: "ok" as const }]
      : picked
        ? [{ text: "Not quite. Try another word.", tone: "error" as const }]
        : []),
  ];
 
  return (
    <div className={s.wrap}>
      <p className={s.label}>
        Fill in the blank · {index + 1}/{items.length}
      </p>
 
      <TambayWindow lines={says} />
 
      <div className={s.card}>
        <div className={s.cardBody}>
          <p className={s.fillSentence}>
            {item.before ? `${item.before} ` : ""}
            <span className={cx(s.blank, solved && s.blankDone)}>{solved ? item.answer : "?"}</span>
            {item.after}
          </p>
        </div>
      </div>
 
      <div className={s.options}>
        {item.options.map((o) => (
          <button
            key={o}
            type="button"
            className={cx(
              s.chip,
              picked === o && o === item.answer && s.chipRight,
              picked === o && o !== item.answer && s.chipWrong,
            )}
            disabled={solved}
            onClick={() => choose(o)}
          >
            {o}
          </button>
        ))}
      </div>
 
      {solved && (
        <button type="button" className="login-btn login-btn-primary" onClick={next}>
          {last ? doneLabel : "Next"}
        </button>
      )}
    </div>
  );
}
 