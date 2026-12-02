export type Start = "house" | "airport";
export type Tier = "high" | "mid" | "low";
export type ModuleResult = { pct: number; stars: number };
// modules fills in as the player finishes each module; score and tier arrive with the chapter test.
export type ChapterResult = { modules: Record<string, ModuleResult>; score?: number; tier?: Tier };
export type Save = { start?: Start; chapters: Record<string, ChapterResult> };
 
const KEY = "tambay-save";
 
// Raw string snapshot, handy for useSyncExternalStore (a string compares by value).
export function rawSave(): string {
  try {
    return localStorage.getItem(KEY) ?? "";
  } catch {
    return "";
  }
}
 
export function parseSave(raw: string): Save {
  try {
    return { chapters: {}, ...JSON.parse(raw) };
  } catch {
    return { chapters: {} };
  }
}
 
// Only call load/store from effects or event handlers (localStorage doesn't exist on the server).
export const load = (): Save => parseSave(rawSave());
 
export function store(save: Save) {
  try {
    localStorage.setItem(KEY, JSON.stringify(save));
  } catch {
    // storage full or blocked: progress just won't persist
  }
}
 
// Later chapters can branch on how the player did earlier.
export function tierOf(save: Save, chapterId: string): Tier | undefined {
  return save.chapters[chapterId]?.tier;
}
