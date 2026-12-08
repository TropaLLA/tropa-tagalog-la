"use client";
 
import { useState } from "react";
import Image from "next/image";
import TopBar from "@/components/TopBar";
import { VolumeUpFill } from "react-bootstrap-icons";
import { playWord } from "@/lib/audio";
import type { IntroCard } from "@/lib/lessons";
 
// onExit = what the back arrow does. Story Mode passes it so back returns to the module screen.
// Without it, the arrow falls back to a link to /lesson.
export default function IntroCards({
  title,
  cards,
  onDone,
  onExit,
}: {
  title: string;
  cards: IntroCard[];
  onDone: () => void;
  onExit?: () => void;
}) {
  const [i, setI] = useState(0);
  const card = cards[i];
  const last = i === cards.length - 1;
 
  return (
    <>
      <TopBar title={title} backHref="/lesson" onBack={onExit} />
      <div>
        <p className="chat-progress">{i + 1}/{cards.length}</p>
 
        <div className="intro-card">
          <div className="intro-art">
            {card.image ? (
              <Image src={card.image} alt="" width={140} height={140} />
            ) : (
              <span className="intro-emoji" aria-hidden="true">{card.emoji}</span>
            )}
          </div>
          <h2 className="intro-word">{card.word}</h2>
          <p className="intro-phonetic">{card.phonetic}</p>
          <p className="intro-meaning">{card.meaning}</p>
          <button type="button" className="icon-btn" onClick={() => playWord(card.word)} aria-label="Listen">
            <VolumeUpFill size={20} />
          </button>
        </div>
 
        <div className="intro-actions">
          {i > 0 && (
            <button type="button" className="login-btn login-btn-secondary" onClick={() => setI(i - 1)}>
              Back
            </button>
          )}
          <button
            type="button"
            className="login-btn login-btn-primary"
            onClick={() => (last ? onDone() : setI(i + 1))}
          >
            {last ? "Start lesson" : "Next"}
          </button>
        </div>
 
        <button type="button" className="mode-toggle" onClick={onDone}>
          Skip to practice
        </button>
      </div>
    </>
  );
}
