import Link from "next/link";
import BookCover from "./BookCover";

// A whole-tile link to a book's details page.
export default function BookTile({
  olid,
  title,
  authors,
  coverId,
  year,
  badge,
}: {
  olid: string;
  title: string;
  authors: string[];
  coverId: number | null;
  year?: number | null;
  badge?: string;
}) {
  return (
    <Link href={`/details/${olid}`} className="group flex flex-col gap-2 rounded-lg p-2 hover:bg-white">
      <BookCover coverId={coverId} title={title} className="w-full transition group-hover:shadow-md" />
      <span className="line-clamp-2 font-semibold leading-snug group-hover:text-brand">{title}</span>
      <span className="truncate text-sm text-muted">{authors.length ? authors.join(", ") : "Unknown author"}</span>
      <span className="flex items-center justify-between text-xs text-muted">
        <span>{year ?? ""}</span>
        {badge && <span className="rounded bg-brand-soft px-1.5 py-0.5 text-brand-dark">{badge}</span>}
      </span>
    </Link>
  );
}
