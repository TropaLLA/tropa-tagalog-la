"use client";
 
import { useState } from "react";
import Image from "next/image";
import { TAMBAY, type Line } from "@/lib/chapter";
 
// Plays lines one at a time on the visual novel stage. Give it a new `key` per scene.
export default function DialogueScene({ lines, onDone }: { lines: Line[]; onDone: () => void }) {
  const [i, setI] = useState(0);
 
  if (lines.length === 0) {
    queueMicrotask(onDone);
    return null;
  }
 
  const line = lines[i];
  const bg = lines
    .slice(0, i + 1)
    .reverse()
    .find((l) => l.bg)?.bg;
  const last = i === lines.length - 1;
 
  return (
    <div className="chat">
      <div
        className="vn-stage"
        style={bg ? { backgroundImage: `url(${bg})`, backgroundSize: "cover", backgroundPosition: "center" } : undefined}
      >
        <Image src={TAMBAY[line.form ?? "young"]} alt="" width={500} height={1000} className="vn-sprite" priority />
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
