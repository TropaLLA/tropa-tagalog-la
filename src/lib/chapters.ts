import { CHAPTER_1, type Chapter } from "@/lib/chapter";
 
// One entry per slide on the chapter select screen. Add chapters here as you write them.
export type Slide =
  | { kind: "chapter"; number: number; chapter: Chapter; tagline: string }
  | { kind: "soon"; number: number };
 
export const SLIDES: Slide[] = [
  { kind: "chapter", number: 1, chapter: CHAPTER_1, tagline: "Your first day at Lola's house." },
  { kind: "soon", number: 2 },
];
