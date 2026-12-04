import Link from "next/link";
import BookCover from "./BookCover";
import { Stars } from "./Stars";
import { displayName, formatDate } from "@/lib/format";
import type { Review } from "@/lib/types";

// A review with links to the reviewer's profile and, optionally, the book.
export default function ReviewCard({
  review,
  showBook = true,
  actions,
}: {
  review: Review;
  showBook?: boolean;
  actions?: React.ReactNode;
}) {
  const book = typeof review.book === "string" ? null : review.book;
  const olid = typeof review.book === "string" ? review.book : review.book._id;
  return (
    <article className="flex gap-4 rounded-lg border border-line bg-white p-4">
      {showBook && book && (
        <Link href={`/details/${olid}`} className="w-16 shrink-0" aria-label={`Open ${book.title}`}>
          <BookCover coverId={book.coverId} title={book.title} size="S" />
        </Link>
      )}
      <div className="min-w-0 flex-1">
        {showBook && book && (
          <Link href={`/details/${olid}`} className="block truncate font-serif text-lg font-semibold hover:text-brand">
            {book.title}
          </Link>
        )}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
          <Stars value={review.rating} />
          <Link href={`/profile/${review.user._id}`} className="font-semibold text-brand hover:underline">
            {displayName(review.user)}
          </Link>
          <span className="text-muted">{formatDate(review.createdAt)}</span>
          {actions && <span className="ml-auto flex gap-2">{actions}</span>}
        </div>
        <p className="mt-2 whitespace-pre-line break-words text-ink">{review.text}</p>
      </div>
    </article>
  );
}
