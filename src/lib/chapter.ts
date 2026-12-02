import { normalize } from "@/lib/lessons";
import type { IntroCard } from "@/lib/lessons";
 
// Term extends your IntroCard: word = Tagalog, meaning = English, so the
// matching / fill helpers and IntroCards work on terms without conversion.
export type Term = IntroCard & { id: string; alts?: string[] };
 
// Tambay has two forms. Chapter 1 only uses "young"; later chapters can use "old".
export const TAMBAY = { young: "/neutral.png", old: "/neutral.png" }; // swap in real art later
 
export type Line = { speaker?: string; text: string; form?: "young" | "old"; bg?: string };
 
export type Module = {
  id: string;
  title: string;
  terms: Term[]; // aim for 3 or 4 words so a module stays bite-sized
  decipher?: string; // id of a puzzle in PUZZLES, played after the matching round
  intro?: Line[];
  outro: Line[]; // the short story dialogue after the module
};
 
// In finale lines, {answer} = what the learner typed, {correct} = the right Tagalog.
// The words used in finale beats are the ones tested at the end of the chapter.
export type FinaleBeat = { term: string; right: Line[]; wrong: Line[] };
 
export type Chapter = {
  id: string;
  title: string;
  opening: { house: Line[]; airport?: Line[] };
  modules: Module[];
  finale: { beats: FinaleBeat[]; endings: { high: Line[]; mid: Line[]; low: Line[] } };
};
 
export const isRight = (t: Term, answer: string) =>
  [t.word, ...(t.alts ?? [])].some((w) => normalize(w) === normalize(answer));
 
const L = (speaker: string, text: string, extra: Partial<Line> = {}): Line => ({ speaker, text, ...extra });
 
// Placeholder content: replace with your real story and cultural notes, and have a fluent speaker check the Tagalog.
export const CHAPTER_1: Chapter = {
  id: "ch1",
  title: "Chapter 1: Kumusta, Lola",
  opening: {
    house: [
      L("", "Lola's house. The smell of garlic rice, the sound of a radio from the kitchen.", { bg: "/backgrounds/house.png" }),
      L("Tambay", "Psst. I'm Tambay. You understand more than you think you do. Let's prove it."),
      L("Tambay", "Lola is waiting. First, let's learn how to greet her properly."),
    ],
  },
  modules: [
    {
      id: "m1",
      title: "Greeting Lola",
      terms: [
        { id: "kumusta", word: "Kumusta", alts: ["Kumusta ka"], phonetic: "koo-moos-TAH", meaning: "How are you?", emoji: "👋" },
        { id: "lola", word: "Lola", phonetic: "LOH-lah", meaning: "Grandmother", emoji: "👵" },
        { id: "salamat", word: "Salamat", alts: ["Salamat po"], phonetic: "sah-LAH-maht", meaning: "Thank you", emoji: "🙏" },
      ],
      outro: [
        L("Lola", "Apo! Halika, halika."),
        L("Tambay", "She's calling you over. Good thing you know how to say hello."),
      ],
    },
    {
      id: "m2",
      title: "At the table",
      terms: [
        { id: "kain", word: "Kain", alts: ["Kain na"], phonetic: "KAH-in", meaning: "Eat", emoji: "🍽️" },
        { id: "tubig", word: "Tubig", phonetic: "TOO-big", meaning: "Water", emoji: "💧" },
        { id: "masarap", word: "Masarap", phonetic: "mah-sah-RAHP", meaning: "Delicious", emoji: "😋" },
      ],
      outro: [
        L("Lola", "Kain na! I made your favorite."),
        L("Tambay", "Smells amazing. But there's more of the house to see first."),
      ],
    },
    {
      id: "m3",
      title: "Around the house",
      terms: [
        { id: "bahay", word: "Bahay", phonetic: "BAH-hai", meaning: "House", emoji: "🏠" },
        { id: "kusina", word: "Kusina", phonetic: "koo-SEE-nah", meaning: "Kitchen", emoji: "🍳" },
        { id: "pamilya", word: "Pamilya", phonetic: "pah-MEEL-yah", meaning: "Family", emoji: "👨‍👩‍👧" },
      ],
      outro: [
        L("Lola", "Halika, ipapakita ko ang buong bahay."),
        L("Tambay", "A tour! Look at all the family photos on the wall."),
      ],
    },
    {
      id: "m4",
      title: "Meet the family",
      terms: [
        { id: "nanay", word: "Nanay", alts: ["Inay"], phonetic: "NAH-nai", meaning: "Mother", emoji: "👩" },
        { id: "tatay", word: "Tatay", alts: ["Itay"], phonetic: "TAH-tai", meaning: "Father", emoji: "👨" },
        { id: "kapatid", word: "Kapatid", phonetic: "kah-pah-TEED", meaning: "Brother or sister", emoji: "👫" },
      ],
      outro: [
        L("Lola", "Nasa litrato silang lahat. Pamilya natin ito."),
        L("Tambay", "Wait. One of the photos looks like it's missing someone..."),
      ],
    },
  ],
  finale: {
    beats: [
      {
        term: "kumusta",
        right: [L("You", "{answer}, Lola!"), L("Lola", "Mabuti naman! Ang galing mo.")],
        wrong: [L("You", "{answer}, Lola!"), L("Lola", "Ha? '{answer}'? Ang ibig mong sabihin, '{correct}'?")],
      },
      {
        term: "kain",
        right: [L("You", "Tara, {answer} na tayo!"), L("Lola", "Sige, apo. Maupo ka na.")],
        wrong: [L("You", "Tara, {answer} na tayo!"), L("Lola", "Ha? '{answer}'? Ang ibig mong sabihin ba ay '{correct}'?")],
      },
      {
        term: "tubig",
        right: [L("You", "May {answer} po ba?"), L("Lola", "Ito, apo. Malamig.")],
        wrong: [L("You", "May {answer} po ba?"), L("Lola", "Ha? Hindi ko alam iyan. Tubig ba ang gusto mo ('{correct}')?")],
      },
      {
        term: "masarap",
        right: [L("You", "{answer} po ang luto ninyo!"), L("Lola", "Naku, bola! Pero salamat.")],
        wrong: [L("You", "{answer} po ang luto ninyo!"), L("Lola", "Hmm... Ano raw? Ang sabi mo ba ay '{correct}'?")],
      },
      {
        term: "nanay",
        right: [L("You", "Nasaan si {answer}, Lola?"), L("Lola", "Nasa bodega siya. May hinahanap.")],
        wrong: [L("You", "Nasaan si {answer}, Lola?"), L("Lola", "Sino? '{answer}'? Ah, si '{correct}' ba?")],
      },
      {
        term: "salamat",
        right: [L("You", "{answer} po, Lola.")],
        wrong: [L("You", "{answer} po, Lola."), L("Tambay", "Close... it's '{correct}'. Lola understood anyway.")],
      },
    ],
    endings: {
      high: [L("Lola", "Mukhang may sikreto ka sa akin. May dala ka bang sulat?"), L("Tambay", "Wait. What letter?")],
      mid: [L("Lola", "Halika, may ipapakita ako sa iyo sa bodega."), L("Tambay", "Something is in the storeroom...")],
      low: [L("Lola", "Mamaya na tayo mag-usap. May kailangan akong hanapin."), L("Tambay", "Lola seems worried. Let's practice before we follow her.")],
    },
  },
};
