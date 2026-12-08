"use client";
 
import { useMemo, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "react-bootstrap-icons";
import ChapterPlayer from "@/components/ChapterPlayer";
import TopBar from "@/components/TopBar";
import { SLIDES } from "@/lib/chapters";
import type { Chapter } from "@/lib/chapter";
import { parseSave, rawSave, type ChapterResult } from "@/lib/save";
import s from "./StoryHub.module.css";
 
const subscribe = () => () => {};
const TIER_LABEL = { high: "Lola understood you perfectly", mid: "Mostly understood", low: "Lots of confusion at the table" };
const stars = (n: number) => "★".repeat(n) + "☆".repeat(3 - n);
 
type View = { name: "select" } | { name: "modules" } | { name: "play"; only: string; opening: boolean };
 
// Progress counts each module plus the chapter test.
function progressOf(ch: Chapter, r?: ChapterResult) {
  const mods = r?.modules ?? {};
  const testDone = r?.score !== undefined;
  const pcts = [
    ...ch.modules.map((m) => mods[m.id]?.pct).filter((n): n is number => n !== undefined),
    ...(testDone ? [Math.round(r!.score! * 100)] : []),
  ];
  const total = ch.modules.length + 1;
  const avg = pcts.length ? Math.round(pcts.reduce((a, b) => a + b, 0) / pcts.length) : null;
  return { done: pcts.length, total, avg, complete: pcts.length === total };
}
 
function ProgressCard({ number, chapter, result }: { number: number; chapter: Chapter; result?: ChapterResult }) {
  const p = progressOf(chapter, result);
  return (
    <div className={s.progress}>
      <div className={s.progressTop}>
        <span>Chapter {number}</span>
        <span className={`${s.pill} ${p.complete ? s.pillGood : ""}`}>
          {p.complete ? `Complete · ${p.avg}%` : `${p.done}/${p.total} done`}
        </span>
      </div>
      <div className={s.bar}>
        <div className={s.barFill} style={{ width: `${(p.done / p.total) * 100}%` }} />
      </div>
      {p.complete && result?.tier && <p className={s.progressNote}>{TIER_LABEL[result.tier]}</p>}
    </div>
  );
}
 
// Layered preview. Layers drift on their own and shift a little with the pointer, like a scene from the episode.
function ChapterPreview({ title, bg }: { title: string; bg?: string }) {
  const [t, setT] = useState({ x: 0, y: 0 });
  return (
    <div
      className={s.preview}
      style={{ "--px": t.x, "--py": t.y } as React.CSSProperties}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setT({ x: (e.clientX - r.left) / r.width - 0.5, y: (e.clientY - r.top) / r.height - 0.5 });
      }}
      onPointerLeave={() => setT({ x: 0, y: 0 })}
    >
      {bg && (
        <div className={s.bg}>
          <Image src={bg} alt="" fill sizes="(max-width: 480px) 100vw, 420px" className={s.bgImg} priority />
        </div>
      )}
      <div className={s.lights}>
        <span /><span /><span /><span />
      </div>
      <div className={s.hero}>
        <Image src="/neutral.png" alt="" width={300} height={600} className={s.heroImg} priority />
      </div>
      <div className={s.previewTitle}>{title}</div>
    </div>
  );
}
 
export default function StoryHub() {
  const raw = useSyncExternalStore(subscribe, rawSave, () => "");
  const save = useMemo(() => parseSave(raw), [raw]);
  const [view, setView] = useState<View>({ name: "select" });
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState(false);
 
  const slide = SLIDES[index];
 
  // Zoom into the chapter, then swap to its module screen.
  function open() {
    setZoom(true);
    setTimeout(() => {
      setView({ name: "modules" });
      setZoom(false);
    }, 420);
  }
 
  if (view.name === "play" && slide.kind === "chapter") {
    return (
      <div className={s.page}>
        <ChapterPlayer
          key={view.only}
          chapter={slide.chapter}
          only={view.only}
          opening={view.opening}
          onExit={() => setView({ name: "modules" })}
        />
      </div>
    );
  }
 
  if (view.name === "modules" && slide.kind === "chapter") {
    const ch = slide.chapter;
    const result = save.chapters[ch.id];
    const mods = result?.modules ?? {};
    const testPct = result?.score !== undefined ? Math.round(result.score * 100) : null;
    const play = (only: string, opening = false) => setView({ name: "play", only, opening });
 
    return (
      <div className={`${s.page} ${s.enter}`}>
        <TopBar title={ch.title} backHref="/story" onBack={() => setView({ name: "select" })} />
        <ProgressCard number={slide.number} chapter={ch} result={result} />
        <div className={s.grid}>
          {ch.modules.map((m, n) => {
            const r = mods[m.id];
            return (
              <button key={m.id} type="button" className={s.tile} onClick={() => play(m.id, n === 0 && !r)}>
                <span className={s.tileNum}>Module {n + 1}</span>
                <span className={s.tileTitle}>{m.title}</span>
                <span className={`${s.pill} ${r?.pct === 100 ? s.pillGood : ""}`}>{r ? `${r.pct}%` : "Not started"}</span>
                {r && <span className={s.tileStars}>{stars(r.stars)}</span>}
              </button>
            );
          })}
          <button type="button" className={s.tile} onClick={() => play("test")}>
            <span className={s.tileNum}>Finale</span>
            <span className={s.tileTitle}>Chapter test</span>
            <span className={`${s.pill} ${testPct === 100 ? s.pillGood : ""}`}>{testPct !== null ? `${testPct}%` : "Not started"}</span>
          </button>
        </div>
      </div>
    );
  }
 
  // Chapter select
  return (
    <div className={`${s.page} ${s.pageFit}`}>
      <TopBar title="Story Mode" backHref="/lesson" />
      {slide.kind === "chapter" && (
        <ProgressCard number={slide.number} chapter={slide.chapter} result={save.chapters[slide.chapter.id]} />
      )}
 
      <div className={`${s.viewport} ${zoom ? s.zooming : ""}`}>
        <div className={s.track} style={{ transform: `translateX(-${index * 100}%)` }}>
          {SLIDES.map((sl) => (
            <div key={sl.number} className={s.slide} aria-hidden={sl.number !== slide.number}>
              {sl.kind === "chapter" ? (
                <>
                  <ChapterPreview title={`Chapter ${sl.number}`} bg={sl.bg} />
                  <h2 className={s.slideTitle}>{sl.chapter.title}</h2>
                  <p className={s.tagline}>{sl.tagline}</p>
                  <button type="button" className="login-btn login-btn-primary" onClick={open} disabled={sl.number !== slide.number}>
                    Open chapter
                  </button>
                </>
              ) : (
                <div className={s.soonBox}>
                  <span className={s.soonEmoji}>🔒</span>
                  <h2 className={s.slideTitle}>Chapter {sl.number}</h2>
                  <p className={s.tagline}>Coming soon</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
 
      <div className={s.nav}>
        <button type="button" className={s.arrow} aria-label="Previous chapter" disabled={index === 0} onClick={() => setIndex(index - 1)}>
          <ChevronLeft size={20} />
        </button>
        <span className={s.navLabel}>
          {index + 1} / {SLIDES.length}
        </span>
        <button type="button" className={s.arrow} aria-label="Next chapter" disabled={index === SLIDES.length - 1} onClick={() => setIndex(index + 1)}>
          <ChevronRight size={20} />
        </button>
      </div>
    </div>
  );
}
