"use client";
 
import { useEffect, useState } from "react";
import { VolumeUpFill } from "react-bootstrap-icons";
import { normalize } from "@/lib/lessons";
import TambayWindow, { type SayLine } from "@/components/TambayWindow";
import { useReact } from "@/components/StageContext";
import { playWord } from "@/lib/audio";
import { recordActivity } from "@/lib/progress";
import type { QuizItem } from "@/lib/minigames";
import s from "./Story.module.css";
 
const cx = (...c: (string | false)[]) => c.filter(Boolean).join(" ");
 
const QUESTION: Record<QuizItem["kind"], (p: string) => string> = {
  meaning: (p: string) => `What does “${p}” mean?`,
  listen: () => "Listen. What does it mean?",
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
  const react = useReact();
 
  const item = items[index];
  const last = index === items.length - 1;
 
  // Listen questions play on their own when they appear; the button replays the clip.
  const kind = item?.kind;
  const prompt = item?.prompt;
  useEffect(() => {
    if (kind === "listen" && prompt) playWord(prompt);
  }, [kind, prompt]);
 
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
    react(false);
    setMistakes((m) => m + 1);
    setTries((t) => t + 1);
  }
 
  function choose(o: string) {
    if (solved) return;
    setPicked(o);
    if (item.answers.includes(o)) {
      setSolved(true);
      react(true);
    } else wrong();
  }
 
  // Typed answers get two tries, then the answer is shown so nobody gets stuck.
  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (solved || !input.trim()) return;
    if (item.answers.some((a) => normalize(a) === normalize(input))) {
      setSolved(true);
      react(true);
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
 
  const says: SayLine[] = [
    { text: `${item.emoji ? item.emoji + " " : ""}${QUESTION[item.kind](item.prompt)}` },
    ...(solved
      ? [revealed ? { text: `It's “${item.answers[0]}”.`, tone: "hint" as const } : { text: "Magaling!", tone: "ok" as const }]
      : tries > 0
        ? [{ text: "Not quite. Try again.", tone: "error" as const }]
        : []),
  ];
 
  return (
    <div className={s.wrap}>
      <p className={s.label}>
        {label} · {index + 1}/{items.length}
      </p>
 
      <TambayWindow lines={says} />
 
      {item.kind === "listen" && (
        <div className={s.listenRow}>
          <button type="button" className={s.listenBtn} onClick={() => playWord(item.prompt)} aria-label="Play the word">
            <VolumeUpFill size={28} />
          </button>
        </div>
      )}
 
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
 
      {solved && (
        <button type="button" className="login-btn login-btn-primary" onClick={next}>
          {last ? doneLabel : "Next"}
        </button>
      )}
    </div>
  );
}
 