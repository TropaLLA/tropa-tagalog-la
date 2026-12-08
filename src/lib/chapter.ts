import { normalize } from "@/lib/lessons";
import type { IntroCard } from "@/lib/lessons";
 
// Term extends your IntroCard: word = Tagalog, meaning = English, so the
// matching / fill helpers and IntroCards work on terms without conversion.
export type Term = IntroCard & { id: string; alts?: string[] };
 
// Tambay has two forms. Chapter 1 only uses "young"; later chapters can use "old".
export const TAMBAY = { young: "/neutral.png", old: "/neutral.png" }; // swap in real art later
 
// Tambay's expressions. TambayWindow switches between these as the learner answers right or wrong.
export type Mood = "neutral" | "thinking" | "disappointed" | "happy" | "excited";
export const TAMBAY_MOODS: Record<Mood, string> = {
  neutral: TAMBAY.young,
  thinking: "/tambay/thinking.png",
  disappointed: "/tambay/disappointed.png",
  happy: "/tambay/happy.png",
  excited: "/tambay/excited.png",
};
 
// Other characters, by the speaker name used in L("Name", ...). Add new characters here.
export const SPRITES: Record<string, string> = {
  Lola: "/lola.png",
};
 
// mood = optional Tambay expression for a story line, e.g. L("Tambay", "Yes!", { mood: "excited" })
export type Line = { speaker?: string; text: string; form?: "young" | "old"; bg?: string; mood?: Mood };
 
// blank = the grammar word to drill in fill-in-the-blank (po, ng, ang, si...)
export type Sentence = { tl: string; en: string; blank?: string };
 
// A culture note followed by a "what would you do?" choice.
export type Culture = {
  title: string;
  text: string;
  ask: string;
  options: { text: string; good: boolean; why: string }[];
};
 
export type Module = {
  id: string;
  title: string;
  terms: Term[]; // aim for 3 or 4 words so a module stays bite-sized
  decipher?: string; // id of a puzzle in PUZZLES, played after the matching round
  sentences?: Sentence[]; // 2 short sentences using the words; drilled as fill-in-the-blank and sentence building
  culture?: Culture;
  bg?: string; // background for this module's intro/outro scenes; falls back to the chapter's bg
  intro?: Line[];
  outro: Line[]; // the short story dialogue after the module
};
 
// In finale lines, {answer} = what the learner typed, {correct} = the right Tagalog.
// The words used in finale beats are the ones tested at the end of the chapter.
export type FinaleBeat = { term: string; right: Line[]; wrong: Line[] };
 
export type Chapter = {
  id: string;
  title: string;
  bg?: string; // default background for every story scene in the chapter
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
  bg: "/backgrounds/house.jpg",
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
      sentences: [
        { tl: "Kumusta po kayo, Lola?", en: "How are you, Lola?", blank: "po" },
        { tl: "Salamat po, Lola.", en: "Thank you, Lola.", blank: "po" },
      ],
      culture: {
        title: "Mano po",
        text: "In many Filipino families, children greet elders with “mano po”: you take the elder's hand and gently touch the back of it to your forehead. It shows respect. Adding “po” to a sentence does the same job in words.",
        ask: "Lola walks in the door. What do you do?",
        options: [
          { text: "Take her hand to your forehead and say “Mano po, Lola.”", good: true, why: "That's pagmamano, a classic sign of respect." },
          { text: "Wave and say “Hi!”", good: false, why: "It's friendly, but with elders many families expect a sign of respect." },
          { text: "Hug her and say “Kumusta ka?”", good: false, why: "It's warm, but “ka” is the casual form. With Lola, “kayo” and “po” fit better." },
        ],
      },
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
      sentences: [
        { tl: "Gusto ko ng tubig.", en: "I want water.", blank: "ng" },
        { tl: "Masarap ang adobo.", en: "The adobo is delicious.", blank: "ang" },
      ],
      culture: {
        title: "Food is love",
        text: "Offering food is one of the main ways Filipino families show care. A common greeting is “Kumain ka na ba?” (Have you eaten yet?), and hosts often keep offering seconds.",
        ask: "Lola puts a second plate of adobo in front of you. You're nearly full. What's the best move?",
        options: [
          { text: "Thank her warmly, say it's delicious, and take a little more.", good: true, why: "Praising the food and accepting a little shows you value her cooking." },
          { text: "Say no and push the plate away.", good: false, why: "A flat refusal can feel cold when someone is showing love through food." },
          { text: "Ignore the plate and look at your phone.", good: false, why: "Ignoring the offer can come across as disrespectful at the table." },
        ],
      },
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
      sentences: [
        { tl: "Nasa kusina si Lola.", en: "Lola is in the kitchen.", blank: "si" },
        { tl: "Maganda ang bahay ni Lola.", en: "Lola's house is beautiful.", blank: "ni" },
      ],
      culture: {
        title: "Pamilya",
        text: "Many Filipino households are multigenerational: grandparents, parents, children, and sometimes aunts and uncles live together or close by. “Pamilya” usually means the whole extended family, and family photos often fill the walls.",
        ask: "Lola points at a photo and says the woman is your “Tita.” What does that most likely mean?",
        options: [
          { text: "She could be a relative or a close family friend.", good: true, why: "“Tita” (aunt) is also used for close family friends." },
          { text: "She's definitely your mom's sister.", good: false, why: "Often, but not always. Close family friends get the title too." },
          { text: "It's her first name.", good: false, why: "“Tita” is a title, not a name." },
        ],
      },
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
      sentences: [
        { tl: "Nasaan si Nanay?", en: "Where is Mom?", blank: "si" },
        { tl: "Mahal ko ang pamilya ko.", en: "I love my family.", blank: "ang" },
      ],
      culture: {
        title: "Ate and Kuya",
        text: "Filipinos use family titles for people a little older, even cousins and friends: “ate” for an older sister or woman, “kuya” for an older brother or man. Using the title instead of just a name is a sign of respect.",
        ask: "Your older cousin Marco arrives. How do you greet him?",
        options: [
          { text: "“Kumusta, Kuya Marco!”", good: true, why: "The title “Kuya” shows respect for an older male relative." },
          { text: "“Kumusta, Marco.”", good: false, why: "Understandable, but many families expect you to add “Kuya” for someone older." },
          { text: "“Hey Marco!”", good: false, why: "That's friendly, but quite casual for an older cousin." },
        ],
      },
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
 