"use client";
 
import { useState } from "react";
import type { Start } from "@/lib/save";
import TambayWindow, { type SayLine } from "@/components/TambayWindow";
import s from "./Story.module.css";
 
const LEVELS = [
  { label: "None. I'm starting from zero", known: false },
  { label: "A little. I know some words or understand some", known: true },
  { label: "Comfortable. I can follow simple conversations", known: true },
];
 
const QUICK = [
  { q: "What does “salamat” mean?", options: ["Thank you", "Goodbye", "Water"], answer: "Thank you" },
  { q: "What does “tubig” mean?", options: ["Rice", "Water", "Friend"], answer: "Water" },
  { q: "What does “kumusta ka?” mean?", options: ["How are you?", "Where are you?", "Who are you?"], answer: "How are you?" },
];
 
// Self-report first. If they say they know some, three quick questions confirm it.
// No experience (or fewer than 2 right) = airport. Otherwise = house.
export default function Placement({ onDone }: { onDone: (start: Start) => void }) {
  const [step, setStep] = useState(-1);
  const [score, setScore] = useState(0);
 
  if (step === -1) {
    return (
      <div className={s.wrap}>
        <TambayWindow lines={[{ text: "Kumusta! I'm Tambay." }, { text: "Have you learned Tagalog before?" }]} />
        <div className={s.stack}>
          {LEVELS.map((l) => (
            <button
              key={l.label}
              type="button"
              className="login-btn login-btn-primary"
              onClick={() => (l.known ? setStep(0) : onDone("airport"))}
            >
              {l.label}
            </button>
          ))}
        </div>
      </div>
    );
  }
 
  const item = QUICK[step];
  return (
    <div className={s.wrap}>
      <p className={s.label}>
        Quick check · {step + 1}/{QUICK.length}
      </p>
      <TambayWindow lines={[{ text: item.q }]} />
      <div className={s.stack}>
        {item.options.map((o) => (
          <button
            key={o}
            type="button"
            className="login-btn login-btn-yellow"
            onClick={() => {
              const total = score + (o === item.answer ? 1 : 0);
              if (step + 1 < QUICK.length) {
                setScore(total);
                setStep(step + 1);
              } else {
                onDone(total >= 2 ? "house" : "airport");
              }
            }}
          >
            {o}
          </button>
        ))}
      </div>
      <p className={s.hint}>No pressure. This only picks where your story begins.</p>
    </div>
  );
}
