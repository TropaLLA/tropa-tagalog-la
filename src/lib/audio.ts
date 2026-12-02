import { speak } from "@/lib/speech";
 
let current: HTMLAudioElement | null = null;
 
// "Kumusta" -> "kumusta", so a word's clip is public/audio/<this>.mp3
export const audioSlug = (word: string) => word.toLowerCase().replace(/[^a-z]/g, "");
 
// Plays /audio/<word>.mp3. If the file is missing or the browser blocks it,
// it falls back to the browser's built-in voice so the button never does nothing.
export function playWord(word: string) {
  current?.pause();
  const audio = new Audio(`/audio/${audioSlug(word)}.mp3`);
  current = audio;
  audio.play().catch(() => speak(word));
}
