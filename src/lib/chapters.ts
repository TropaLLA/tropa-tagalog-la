import { CHAPTER_1, type Chapter } from "@/lib/chapter";
 
// One entry per slide on the chapter select screen. Add chapters here as you write them.
// bg = background art behind Tambay on the chapter card (a path inside /public).
export type Slide =
  | { kind: "chapter"; number: number; chapter: Chapter; tagline: string; bg?: string }
  | { kind: "soon"; number: number; bg?: string };
 
export const SLIDES: Slide[] = [
  {
    kind: "chapter",
    number: 1,
    chapter: CHAPTER_1,
    tagline: "Your first day at Lola's house.",
    bg: "/backgrounds/chapter1bg.jpg",
  },
  { kind: "soon", number: 2 },
];
