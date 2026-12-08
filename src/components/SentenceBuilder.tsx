"use client";
 
import { useState } from "react";
import type { BuilderItem } from "@/lib/minigames";
import TambayWindow, { type SayLine } from "@/components/TambayWindow";
import { useReact } from "@/components/StageContext";
import { recordActivity } from "@/lib/progress";
import s from "./Story.module.css";
 
const cx = (...c: (string | false)[]) => c.filter(Boolean).join(" ");
 
// Tap word tiles in order to build the Tagalog sentence. Two tries, then the answer is shown.
export default function SentenceBuilder({
  items,
  onDone,
  doneLabel = "Continue",
}: {
  items: BuilderItem[];
  onDone: (mistakes: number) => void;
  doneLabel?: string;
}) {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number[]>([]); // indexes into item.tiles
  const [tries, setTries] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [solved, setSolved] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const react = useReact();
 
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
 
  const answer = item.words.join(" ");
 
  function check() {
    const built = picked.map((n) => item.tiles[n]).join(" ");
    if (built.toLowerCase() === answer.toLowerCase()) {
      setSolved(true);
      react(true);
      return;
    }
    setMistakes((m) => m + 1);
    react(false);
    if (tries + 1 >= 2) {
      setPicked([]);
      setRevealed(true);
      setSolved(true);
    } else {
      setTries(tries + 1);
    }
  }
 
  function next() {
    if (last) {
      recordActivity();
      onDone(mistakes);
      return;
    }
    setIndex(index + 1);
    setPicked([]);
    setTries(0);
    setSolved(false);
    setRevealed(false);
  }
 
  const says: SayLine[] = [
    { text: `How do you say “${item.en}”?` },
    ...(solved
      ? [revealed ? { text: `It's “${answer}”.`, tone: "hint" as const } : { text: "Magaling!", tone: "ok" as const }]
      : tries > 0
        ? [{ text: "Not quite. Check the word order and try again.", tone: "error" as const }]
        : []),
  ];
 
  return (
    <div className={s.wrap}>
      <p className={s.label}>
        Build the sentence · {index + 1}/{items.length}
      </p>
 
      <TambayWindow lines={says} />
 
      <div className={s.answerBox}>
        {picked.length === 0 && <span className={s.hint}>Tap the words in order</span>}
        {picked.map((n) => (
          <button
            key={n}
            type="button"
            className={s.chip}
            disabled={solved}
            onClick={() => setPicked(picked.filter((p) => p !== n))}
          >
            {item.tiles[n]}
          </button>
        ))}
      </div>
 
      <div className={s.tiles}>
        {item.tiles.map((t, n) => (
          <button
            key={n}
            type="button"
            className={cx(s.chip, picked.includes(n) && s.chipDone)}
            disabled={solved || picked.includes(n)}
            onClick={() => setPicked([...picked, n])}
          >
            {t}
          </button>
        ))}
      </div>
 
      {solved ? (
        <button type="button" className="login-btn login-btn-primary" onClick={next}>
          {last ? doneLabel : "Next"}
        </button>
      ) : (
        <button type="button" className="login-btn login-btn-primary" disabled={picked.length === 0} onClick={check}>
          Check
        </button>
      )}
    </div>
  );
}
 