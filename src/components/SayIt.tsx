"use client";
 
import { useRef, useState, useSyncExternalStore } from "react";
import { MicFill, VolumeUpFill } from "react-bootstrap-icons";
import TambayWindow, { type SayLine } from "@/components/TambayWindow";
import { useReact } from "@/components/StageContext";
import { playWord } from "@/lib/audio";
import type { Term } from "@/lib/chapter";
import { normalize } from "@/lib/lessons";
import { recordActivity } from "@/lib/progress";
import { canListen, listenAll, type ListenError } from "@/lib/speech";
import s from "./SayIt.module.css";
 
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
  denied: "I can't use the microphone. Allow it in your browser's site settings (the lock icon by the address), or skip this round.",
  silence: "I didn't hear anything. Tap the mic and try again.",
  service: "This browser's speech service isn't available (it happens in Brave and some others). Try Chrome or Edge, or skip this round.",
  other: "I couldn't start the microphone. Check that it's allowed and not in use by another app, or skip this round.",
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
  const stopRef = useRef<(() => void) | null>(null);
  const [index, setIndex] = useState(0);
  const [listening, setListening] = useState(false);
  const [phase, setPhase] = useState<"mic" | "speech" | null>(null);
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
 
  // Tapping the mic while it is listening stops it early.
  function toggle() {
    if (listening) {
      stopRef.current?.();
      return;
    }
    if (solved || gaveUp) return;
    setProblem(null);
    setHeard(null);
    setPhase(null);
    setListening(true);
    let guesses: string[] = [];
    const stop = listenAll(
      (g) => {
        guesses = g;
      },
      (error) => {
        stopRef.current = null;
        setListening(false);
        setPhase(null);
        if (guesses.length) check(guesses);
        else setProblem(error ?? "silence");
      },
      setPhase,
    );
    if (stop) {
      stopRef.current = stop;
    } else {
      setListening(false);
      setProblem("other");
    }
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
 
  const caption = listening
    ? phase === "speech"
      ? "I hear you…"
      : phase === "mic"
        ? "Mic is on. Say it now!"
        : "Starting the microphone…"
    : solved || gaveUp
      ? ""
      : `Tap the mic, then say “${t.word}”`;
 
  return (
    <div className={s.wrap}>
      <p className={s.label}>
        Say it · {index + 1}/{terms.length}
      </p>
 
      <TambayWindow lines={says} />
 
      <div className={s.word}>
        <span className={s.wordEmoji}>{t.emoji}</span>
        <div className={s.wordBody}>
          <p className={s.wordText}>{t.word}</p>
          <p className={s.wordSub}>
            {t.phonetic} · {t.meaning}
          </p>
        </div>
        <button type="button" className={s.hear} onClick={() => playWord(t.word)} aria-label="Hear the word">
          <VolumeUpFill size={22} />
        </button>
      </div>
 
      <div className={s.micArea}>
        <button
          type="button"
          className={cx(s.mic, listening && s.micOn)}
          onClick={toggle}
          disabled={solved || gaveUp || !supported}
          aria-label={listening ? "Stop listening" : "Tap and say the word"}
        >
          <MicFill size={40} />
        </button>
        {caption && <p className={s.caption}>{caption}</p>}
        {heard && <span className={s.heard}>You said: “{heard}”</span>}
      </div>
 
      {(solved || gaveUp) && (
        <button type="button" className="login-btn login-btn-primary" onClick={next}>
          {last ? "Continue" : "Next"}
        </button>
      )}
 
      <button type="button" className="mode-toggle" onClick={() => onDone(mistakes, answered)}>
        Skip speaking practice
      </button>
      <p className={s.fine}>Uses your browser&apos;s speech recognition.</p>
    </div>
  );
}
 