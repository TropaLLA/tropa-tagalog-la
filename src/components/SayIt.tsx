"use client";
 
import { useState, useSyncExternalStore } from "react";
import { MicFill, VolumeUpFill } from "react-bootstrap-icons";
import TambayWindow, { type SayLine } from "@/components/TambayWindow";
import { useReact } from "@/components/StageContext";
import { playWord } from "@/lib/audio";
import type { Term } from "@/lib/chapter";
import { normalize } from "@/lib/lessons";
import { recordActivity } from "@/lib/progress";
import { canListen, listenAll, type ListenError } from "@/lib/speech";
import s from "./Story.module.css";
 
const cx = (...c: (string | false)[]) => c.filter(Boolean).join(" ");
const noSubscribe = () => () => {};
 
// Edit distance, so a recognizer that hears "kumusa" for "kumusta" still counts.
function distance(a: string, b: string) {
  const row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cur = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
  }
  return row[b.length];
}
 
// Forgiving on purpose: speech recognizers are shaky with Tagalog, and this is practice, not a test.
function heardRight(t: Term, guesses: string[]) {
  const targets = [t.word, ...(t.alts ?? [])].map(normalize);
  return guesses.some((g) => {
    const n = normalize(g);
    return targets.some(
      (x) => n === x || (x.length >= 4 && n.includes(x)) || distance(n, x) <= (x.length >= 7 ? 2 : x.length >= 5 ? 1 : 0),
    );
  });
}
 
const PROBLEM: Record<ListenError | "unsupported", string> = {
  denied: "I can't use the microphone. Allow it in your browser's site settings, or skip this round.",
  silence: "I didn't hear anything. Tap the mic and try again.",
  other: "Something went wrong with the microphone. Try again.",
  unsupported: "This browser can't listen. Try Chrome or Edge, or skip this round.",
};
 
// Say each word out loud. Never blocks: two tries per word, and the round can be skipped any time.
// onDone(mistakes, answered): answered = how many words were finished (skipped words don't count).
export default function SayIt({
  terms,
  onDone,
}: {
  terms: Term[];
  onDone: (mistakes: number, answered: number) => void;
}) {
  const react = useReact();
  const supported = useSyncExternalStore(noSubscribe, canListen, () => true);
  const [index, setIndex] = useState(0);
  const [listening, setListening] = useState(false);
  const [heard, setHeard] = useState<string | null>(null);
  const [problem, setProblem] = useState<ListenError | null>(null);
  const [tries, setTries] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [solved, setSolved] = useState(false);
  const [answered, setAnswered] = useState(0);
 
  const t = terms[index];
  if (!t) {
    return (
      <div className={s.wrap}>
        <button type="button" className="login-btn login-btn-primary" onClick={() => onDone(0, 0)}>
          Continue
        </button>
      </div>
    );
  }
 
  const last = index === terms.length - 1;
  const gaveUp = !solved && tries >= 2;
  const issue = !supported ? "unsupported" : problem;
 
  function check(guesses: string[]) {
    setHeard(guesses[0]);
    if (heardRight(t, guesses)) {
      setSolved(true);
      react(true);
    } else {
      setTries((n) => n + 1);
      setMistakes((m) => m + 1);
      react(false);
    }
  }
 
  function start() {
    if (listening || solved || gaveUp) return;
    setProblem(null);
    setHeard(null);
    setListening(true);
    let guesses: string[] = [];
    const ok = listenAll(
      (g) => {
        guesses = g;
      },
      (error) => {
        setListening(false);
        if (guesses.length) check(guesses);
        else setProblem(error ?? "silence");
      },
    );
    if (!ok) setListening(false);
  }
 
  function next() {
    const done = answered + 1;
    if (last) {
      recordActivity();
      onDone(mistakes, done);
      return;
    }
    setAnswered(done);
    setIndex(index + 1);
    setHeard(null);
    setProblem(null);
    setTries(0);
    setSolved(false);
  }
 
  const says: SayLine[] = [
    { text: `Say it out loud: “${t.word}”` },
    ...(solved
      ? [{ text: "Magaling! I heard you.", tone: "ok" as const }]
      : gaveUp
        ? [{ text: `Good try! It sounds like ${t.phonetic}.`, tone: "hint" as const }]
        : heard
          ? [{ text: `I heard “${heard}”. Try once more!`, tone: "error" as const }]
          : issue
            ? [{ text: PROBLEM[issue], tone: "hint" as const }]
            : []),
  ];
 
  return (
    <div className={s.wrap}>
      <p className={s.label}>
        Say it · {index + 1}/{terms.length}
      </p>
 
      <TambayWindow lines={says} />
 
      <div className={s.card}>
        <div className={s.emoji}>{t.emoji}</div>
        <div className={s.cardBody}>
          <p className={s.question}>{t.word}</p>
          <p className={s.english}>
            {t.phonetic} · {t.meaning}
          </p>
        </div>
      </div>
 
      <div className={s.micRow}>
        <button type="button" className={s.listenBtn} onClick={() => playWord(t.word)} aria-label="Hear the word">
          <VolumeUpFill size={28} />
        </button>
        <button
          type="button"
          className={cx(s.micBtn, listening && s.micOn)}
          onClick={start}
          disabled={listening || solved || gaveUp || !supported}
          aria-label={listening ? "Listening" : "Tap and say the word"}
        >
          <MicFill size={32} />
        </button>
      </div>
      <p className={s.hint} style={{ textAlign: "center" }}>
        {listening ? "Listening…" : "Tap the mic and say it. Your browser's speech service listens."}
      </p>
 
      {(solved || gaveUp) && (
        <button type="button" className="login-btn login-btn-primary" onClick={next}>
          {last ? "Continue" : "Next"}
        </button>
      )}
 
      <button type="button" className="mode-toggle" onClick={() => onDone(mistakes, answered)}>
        Skip speaking practice
      </button>
    </div>
  );
}
