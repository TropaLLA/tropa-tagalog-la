"use client";
 
import { createContext, useCallback, useContext, useMemo, useState } from "react";
import type { Mood } from "@/lib/chapter";
 
// Shared "stage" for one module: the background behind Tambay's window and his current mood.
// ChapterPlayer wraps each module in a StageProvider with a new key, so the mood resets per module.
 
// Right after right climbs to excited. Any wrong drops straight to disappointed
// (there is no stronger "bad" image yet; add one here later if you draw it).
export function nextMood(prev: Mood, right: boolean): Mood {
  if (right) return prev === "happy" || prev === "excited" ? "excited" : "happy";
  return "disappointed";
}
 
type Stage = { bg?: string; mood: Mood; react: (right: boolean) => void };
 
const StageContext = createContext<Stage | null>(null);
 
export function StageProvider({ bg, children }: { bg?: string; children: React.ReactNode }) {
  const [mood, setMood] = useState<Mood>("neutral");
  const react = useCallback((right: boolean) => setMood((m) => nextMood(m, right)), []);
  const value = useMemo(() => ({ bg, mood, react }), [bg, mood, react]);
  return <StageContext.Provider value={value}>{children}</StageContext.Provider>;
}
 
// null outside Story Mode (e.g. if a minigame is reused on another page).
export const useStage = () => useContext(StageContext);
 
// Call react(true) on a right answer, react(false) on a wrong one. Safe to call outside a StageProvider.
export function useReact() {
  return useStage()?.react ?? noop;
}
const noop = () => {};
 