"use client";
 
import Sprite, { stageStyle } from "@/components/Sprite";
import { TAMBAY_MOODS } from "@/lib/chapter";
import { useStage } from "@/components/StageContext";
 
export type SayLine = { text: string; tone?: "ok" | "error" | "hint" };
 
// Tambay's speech window, the same look as the chat lessons (stage, sprite, name tag, speech box).
// Pass the lines he is saying right now: the question, then feedback after an answer.
// Background and mood come from the StageProvider in ChapterPlayer. Before any answer he looks thoughtful.
export default function TambayWindow({ lines }: { lines: SayLine[] }) {
  const stage = useStage();
  const mood = !stage || stage.mood === "neutral" ? "thinking" : stage.mood;
  const bg = stage?.bg;
 
  return (
    <div
      className="vn-stage"
      style={stageStyle(bg)}
    >
      <Sprite src={TAMBAY_MOODS[mood]} alt="Tambay" />
      <div className="vn-box">
        <div className="vn-name">Tambay</div>
        {lines.map((l, i) => (
          <div key={i} className={`vn-line ${l.tone ?? ""}`}>
            {l.text}
          </div>
        ))}
      </div>
    </div>
  );
}
 