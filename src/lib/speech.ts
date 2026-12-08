type Recognizer = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onend: (() => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  start: () => void;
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
 
export type ListenError = "denied" | "silence" | "other";
 
// Like listen, but gives back the recognizer's top few guesses (useful for short words), and tells
// onEnd why it stopped if something went wrong. Returns false if the browser can't do it.
export function listenAll(onResult: (guesses: string[]) => void, onEnd: (error?: ListenError) => void): boolean {
  const w = window as unknown as SpeechWindow;
  const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
  if (!Ctor) return false;
  const rec = new Ctor();
  rec.lang = "fil-PH";
  rec.interimResults = false;
  rec.maxAlternatives = 5;
  let error: ListenError | undefined;
  rec.onresult = (e) => onResult(Array.from(e.results[0], (a) => a.transcript));
  rec.onerror = (e) => {
    error = e.error === "not-allowed" || e.error === "service-not-allowed" ? "denied" : e.error === "no-speech" ? "silence" : "other";
  };
  rec.onend = () => onEnd(error);
  rec.start();
  return true;
}
