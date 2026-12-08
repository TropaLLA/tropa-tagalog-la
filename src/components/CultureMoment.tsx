"use client";
 
import { useState } from "react";
import type { Culture } from "@/lib/chapter";
import TambayWindow, { type SayLine } from "@/components/TambayWindow";
import { useReact } from "@/components/StageContext";
import s from "./Story.module.css";
 
const cx = (...c: (string | false)[]) => c.filter(Boolean).join(" ");
 
// A short culture note, then a "what would you do?" choice. Nobody is marked wrong:
// every answer gets an explanation, and the most expected choice is shown.
export default function CultureMoment({ culture, onDone }: { culture: Culture; onDone: () => void }) {
  const [asking, setAsking] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  const react = useReact();
  const best = culture.options.find((o) => o.good);
 
  if (!asking) {
    return (
      <div className={s.wrap}>
        <p className={s.label}>Culture note</p>
        <h1 className={s.title}>{culture.title}</h1>
        <div className={s.card}>
          <div className={s.cardBody}>
            <p className={s.noteText}>{culture.text}</p>
          </div>
        </div>
        <button type="button" className="login-btn login-btn-primary" onClick={() => setAsking(true)}>
          Got it
        </button>
      </div>
    );
  }
 
  const choice = picked === null ? null : culture.options[picked];
  const says: SayLine[] = [
    { text: culture.ask },
    ...(choice
      ? [
          {
            text: `${choice.good ? "Nice instinct! " : "Good try. "}${choice.why}${!choice.good && best ? ` Most families would expect: ${best.text}` : ""}`,
            tone: choice.good ? ("ok" as const) : ("hint" as const),
          },
        ]
      : []),
  ];
 
  return (
    <div className={s.wrap}>
      <p className={s.label}>What would you do?</p>
      <TambayWindow lines={says} />
 
      <div className={s.stack}>
        {culture.options.map((o, n) => (
          <button
            key={n}
            type="button"
            className={cx(s.chip, s.chipText, picked !== null && o.good && s.chipRight, picked === n && !o.good && s.chipSoft)}
            disabled={picked !== null}
            onClick={() => {
              setPicked(n);
              react(o.good);
            }}
          >
            {o.text}
          </button>
        ))}
      </div>
 
      {choice && (
        <button type="button" className="login-btn login-btn-primary" onClick={onDone}>
          Continue
        </button>
      )}
    </div>
  );
}
 