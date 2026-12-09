import { speak } from "@/lib/speech";
 
let current: HTMLAudioElement | null = null;
 
// "Kumusta" -> "kumusta", so a word's clip is public/audio/<this>.mp3
export const audioSlug = (word: string) => word.toLowerCase().replace(/[^a-z]/g, "");
 
// Plays /audio/<word>.mp3.
// Only a file that fails to load falls back to the browser's built-in voice. A blocked autoplay, or a clip
// interrupted by the next one, stays quiet, otherwise the clip and the browser voice end up playing together.
export function playWord(word: string) {
  current?.pause();
  if (typeof window !== "undefined") window.speechSynthesis?.cancel();
  const audio = new Audio(`/audio/${audioSlug(word)}.mp3`);
  current = audio;
  audio.addEventListener(
    "error",
    () => {
      if (current === audio) speak(word);
    },
    { once: true },
  );
  audio.play().catch(() => {
    // Autoplay can be blocked until the first tap. The speaker button always works.
  });
}
