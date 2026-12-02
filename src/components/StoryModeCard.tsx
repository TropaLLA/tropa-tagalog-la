import Link from "next/link";
import { BookFill } from "react-bootstrap-icons";
import s from "./StoryHub.module.css";
 
// Big story mode button for the lessons page.
export default function StoryModeCard() {
  return (
    <Link href="/story" className={s.storyCard}>
      <span className={s.storyIcon}>
        <BookFill size={28} />
      </span>
      <span className={s.storyText}>
        <strong>Story Mode</strong>
        <small>Learn Tagalog through Tambay&apos;s story</small>
      </span>
    </Link>
  );
}
