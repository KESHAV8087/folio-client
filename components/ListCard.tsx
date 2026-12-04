import Link from "next/link";
import BookCover from "./BookCover";
import { displayName, plural } from "@/lib/format";
import type { ReadingList } from "@/lib/types";

// A whole-card link to a reading list, with its first covers stacked.
export default function ListCard({ list }: { list: ReadingList }) {
  return (
    <Link href={`/lists/${list._id}`} className="flex flex-col gap-3 rounded-lg border border-line bg-white p-4 hover:border-brand">
      <div className="flex -space-x-4">
        {list.books.slice(0, 4).map((b) => (
          <BookCover key={b._id} coverId={b.coverId} title={b.title} size="S" className="w-14 ring-2 ring-white" />
        ))}
        {list.books.length === 0 && <div className="h-20 w-14 rounded-md bg-brand-soft" />}
      </div>
      <span className="font-serif text-lg font-semibold leading-snug">{list.title}</span>
      <span className="flex justify-between text-sm text-muted">
        <span className="truncate">by {displayName(list.curator)}</span>
        <span className="shrink-0 tabular-nums">{plural(list.books.length, "book")}</span>
      </span>
    </Link>
  );
}

