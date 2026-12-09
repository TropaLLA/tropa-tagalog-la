type Recognizer = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onend: (() => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onaudiostart: (() => void) | null;
  onspeechstart: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};
type RecognizerCtor = new () => Recognizer;
 
type SpeechWindow = {
  SpeechRecognition?: RecognizerCtor;
  webkitSpeechRecognition?: RecognizerCtor;
};
 
// Says the text out loud using the browser's built-in voice.
export function speak(text: string) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "fil-PH";
  utterance.rate = 0.85; // a little slower so learners can follow
  const voice = window.speechSynthesis.getVoices().find((v) => /^(fil|tl)/i.test(v.lang));
  if (voice) utterance.voice = voice;
  window.speechSynthesis.speak(utterance);
}
 
// True when this browser has speech recognition (mainly Chrome and Edge).
export const canListen = () =>
  typeof window !== "undefined" && ("SpeechRecognition" in window || "webkitSpeechRecognition" in window);
 
// Listens once and returns what was heard. Returns false if the browser can't do it.
export function listen(onResult: (heard: string) => void, onEnd: () => void): boolean {
  const w = window as unknown as SpeechWindow;
  const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
  if (!Ctor) return false;
  const rec = new Ctor();
  rec.lang = "fil-PH";
  rec.interimResults = false;
  rec.onresult = (e) => onResult(e.results[0][0].transcript);
  rec.onend = onEnd;
  rec.onerror = onEnd;
  rec.start();
  return true;
}
 
// denied = microphone blocked, silence = nothing heard, service = the browser's speech service is
// unavailable (common in Brave and some other browsers), other = anything else, including a mic that never opened.
export type ListenError = "denied" | "silence" | "service" | "other";
 
// Like listen, but gives back the recognizer's top few guesses, reports when the mic opens ("mic") and
// when speech is detected ("speech"), and tells onEnd why it stopped if something went wrong.
// Gives up on its own if the mic never opens (5s) or listening runs long (12s).
// Returns a function that stops listening early, or null if the browser can't do it.
export function listenAll(
  onResult: (guesses: string[]) => void,
  onEnd: (error?: ListenError) => void,
  onStatus?: (status: "mic" | "speech") => void,
): (() => void) | null {
  const w = window as unknown as SpeechWindow;
  const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
  if (!Ctor) return null;
  const rec = new Ctor();
  rec.lang = "fil-PH";
  rec.interimResults = false;
  rec.maxAlternatives = 5;
 
  let error: ListenError | undefined;
  let micOpened = false;
  const timers: number[] = [];
 
  rec.onaudiostart = () => {
    micOpened = true;
    onStatus?.("mic");
  };
  rec.onspeechstart = () => onStatus?.("speech");
  rec.onresult = (e) => onResult(Array.from(e.results[0], (a) => a.transcript));
  rec.onerror = (e) => {
    error =
      e.error === "not-allowed" || e.error === "service-not-allowed"
        ? "denied"
        : e.error === "no-speech"
          ? "silence"
          : e.error === "network"
            ? "service"
            : "other";
  };
  rec.onend = () => {
    timers.forEach((t) => window.clearTimeout(t));
    onEnd(error ?? (micOpened ? undefined : "other"));
  };
 
  timers.push(
    window.setTimeout(() => {
      if (!micOpened) rec.abort();
    }, 5000),
    window.setTimeout(() => rec.stop(), 12000),
  );
  rec.start();
  return () => rec.stop();
}
