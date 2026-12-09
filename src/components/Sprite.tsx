"use client";
 
import { useState } from "react";
import Image from "next/image";
import { TAMBAY } from "@/lib/chapter";
 
// A character image that falls back to default Tambay if its file is missing,
// so a typo or not-yet-drawn expression never leaves an empty window.
export default function Sprite({ src, alt, priority }: { src: string; alt: string; priority?: boolean }) {
  const [failed, setFailed] = useState<string | null>(null);
  if (process.env.NODE_ENV !== "production" && !src) {
    console.warn(`Sprite got an empty src for "${alt}". Check the sprite lists in chapter.ts.`);
  }
  const shown = !src || failed === src ? TAMBAY.young : src;
  if (!shown) return null;
  return (
    <Image
      key={shown}
      src={shown}
      alt={alt}
      width={500}
      height={1000}
      className="vn-sprite"
      priority={priority}
      onError={() => setFailed(src)}
    />
  );
}
 
// Background style for a .vn-stage. The warm gradient sits under the image,
// so a missing background file shows the gradient instead of a blank box.
export const stageStyle = (bg?: string): React.CSSProperties | undefined =>
  bg
    ? {
        backgroundImage: `url(${bg}), linear-gradient(#fbe7c3, #f1c98a)`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }
    : undefined;
 