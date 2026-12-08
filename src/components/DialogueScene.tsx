"use client";
 
import { useState } from "react";
import Sprite, { stageStyle } from "@/components/Sprite";
import { SPRITES, TAMBAY, TAMBAY_MOODS, type Line } from "@/lib/chapter";
 
// Who is drawn for a line. Tambay uses his form (or a mood if the line sets one);
// other characters come from SPRITES. Lines by "You" or the narrator ("") keep whoever was last on screen.
function spriteFor(lines: Line[], i: number) {
  for (let n = i; n >= 0; n--) {
    const l = lines[n];
    if (l.speaker && SPRITES[l.speaker]) return { src: SPRITES[l.speaker], who: l.speaker };
    if (l.speaker === "Tambay") return { src: l.mood ? TAMBAY_MOODS[l.mood] : TAMBAY[l.form ?? "young"], who: "Tambay" };
  }
  return { src: TAMBAY.young, who: "Tambay" };
}
 
// Plays lines one at a time on the visual novel stage. Give it a new `key` per scene.
// bg = the scene's default background. A line with its own bg overrides it from that line on.
export default function DialogueScene({
  lines,
  onDone,
  bg: sceneBg,
}: {
  lines: Line[];
  onDone: () => void;
  bg?: string;
}) {
  const [i, setI] = useState(0);
 
  if (lines.length === 0) {
    queueMicrotask(onDone);
    return null;
  }
 
  const line = lines[i];
  const bg =
    lines
      .slice(0, i + 1)
      .reverse()
      .find((l) => l.bg)?.bg ?? sceneBg;
  const sprite = spriteFor(lines, i);
  const last = i === lines.length - 1;
 
  return (
    <div className="chat">
      <div
        className="vn-stage"
        style={stageStyle(bg)}
      >
        <Sprite src={sprite.src} alt={sprite.who} priority />
        <div className="vn-box">
          {line.speaker && <div className="vn-name">{line.speaker}</div>}
          <div className="vn-line">{line.text}</div>
        </div>
      </div>
      <button type="button" className="login-btn login-btn-primary" onClick={() => (last ? onDone() : setI(i + 1))}>
        Continue
      </button>
    </div>
  );
}
 