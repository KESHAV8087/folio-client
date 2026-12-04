"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { FaBookmark, FaListUl, FaPlus, FaTrash } from "react-icons/fa6";
import * as api from "@/lib/api";
import { getWork, NotFoundError, type WorkDetails } from "@/lib/openlibrary";
import { displayName, formatNumber, formatRating, SHELF_LABEL } from "@/lib/format";
import { useSession } from "@/lib/session";
import type { BookSnapshot, BookSummary, ReadingList, Review, ShelfStatus } from "@/lib/types";
import BookCover from "@/components/BookCover";
import ReviewCard from "@/components/ReviewCard";
import { Stars, StarInput } from "@/components/Stars";
import { Empty, ErrorBox, Loading, Section, inputClass, labelClass, primaryButton, secondaryButton } from "@/components/ui";

const STATUSES: ShelfStatus[] = ["WANT_TO_READ", "READING", "READ"];

// Goes back to the exact search results (or wherever you came from); falls back to /search.
function BackButton() {
  const router = useRouter();
  const goBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) router.back();
    else router.push("/search");
  };
  return (
    <button type="button" onClick={goBack} className="mb-4 inline-flex items-center gap-2 text-sm text-brand hover:underline">
      ← Back
    </button>
  );
}


export default function Details() {
  const { olid } = useParams<{ olid: string }>();
  const router = useRouter();
  const { user, ready } = useSession();
  const [work, setWork] = useState<WorkDetails | null>(null);
  const [summary, setSummary] = useState<BookSummary | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [myLists, setMyLists] = useState<ReadingList[]>([]);
  const [listId, setListId] = useState("");
  const [rating, setRating] = useState(0);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loadError, setLoadError] = useState("");

  const loadLocal = useCallback(async () => {
    const [s, r] = await Promise.all([api.bookSummary(olid), api.bookReviews(olid)]);
    setSummary(s);
    setReviews(r);
  }, [olid]);

  useEffect(() => {
    setLoadError("");
    getWork(olid).then(setWork).catch((e) =>
      setLoadError(e instanceof NotFoundError ? e.message : "Could not reach Open Library. Please try again.")
    );
  }, [olid]);

  useEffect(() => {
    if (!ready) return;
    loadLocal().catch(() => setSummary(null));
    if (user?.role === "CURATOR") api.lists({ curator: user._id, limit: 50 }).then(setMyLists).catch(() => setMyLists([]));
  }, [ready, user, loadLocal]);

  const mine = user ? reviews.find((r) => r.user._id === user._id) : undefined;
  useEffect(() => {
    if (mine) {
      setRating(mine.rating);
      setText(mine.text);
    }
  }, [mine]);

  if (loadError) {
    return (
      <div className="space-y-4">
        <BackButton />
        <ErrorBox message={loadError} />
      </div>
    );
  }
  if (!work) return <Loading label="Loading book details…" />;

  const snapshot: BookSnapshot = {
    title: work.title,
    authors: work.authors.map((a) => a.name),
    coverId: work.coverId,
    firstPublishYear: work.firstPublishYear,
  };
  const requireLogin = () => router.push(`/login?next=${encodeURIComponent(`/details/${olid}`)}`);
  const run = async (action: () => Promise<unknown>, done?: string) => {
    setError("");
    setNotice("");
    try {
      await action();
      await loadLocal();
      if (done) setNotice(done);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    }
  };

  const submitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rating) return setError("Pick a star rating first.");
    if (text.trim().length < 3) return setError("Write at least a few words.");
    run(() => api.saveReview(olid, rating, text.trim(), snapshot), mine ? "Your review was updated." : "Thanks for your review!");
  };

  const counts = summary?.shelfCounts;
  const canReview = user && (user.role === "READER" || user.role === "CURATOR");

  return (
    <div className="space-y-10">
      <BackButton />

      <div className="grid gap-8 md:grid-cols-[220px_1fr]">
        <div className="mx-auto w-48 md:w-full">
          <BookCover coverId={work.coverId} title={work.title} size="L" />
        </div>
        <div className="min-w-0 space-y-4">
          <div>
            <h1 className="font-serif text-3xl font-bold leading-tight sm:text-4xl">{work.title}</h1>
            <p className="mt-1 text-lg text-muted">
              {work.authors.length ? `by ${work.authors.map((a) => a.name).join(", ")}` : "Unknown author"}
              {work.firstPublishDate && <span> · first published {work.firstPublishDate}</span>}
            </p>
          </div>

          <dl className="grid max-w-xl grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-lg border border-line bg-white p-3">
              <dt className="text-xs text-muted">Folio rating</dt>
              <dd className="text-right text-xl font-semibold tabular-nums">{formatRating(summary?.averageRating ?? null)}</dd>
            </div>
            {[["Reviews", summary?.reviewCount ?? 0], ["Reading now", counts?.READING ?? 0], ["Have read", counts?.READ ?? 0]].map(([label, n]) => (
              <div key={String(label)} className="rounded-lg border border-line bg-white p-3">
                <dt className="text-xs text-muted">{label}</dt>
                <dd className="text-right text-xl font-semibold tabular-nums">{formatNumber(Number(n))}</dd>
              </div>
            ))}
          </dl>
          {summary?.averageRating != null && <Stars value={summary.averageRating} className="text-xl" />}

          <div className="rounded-lg border border-line bg-white p-4">
            {!user && ready && (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p>Want to shelve, review, or add this book to a list?</p>
                <button type="button" onClick={requireLogin} className={primaryButton}>Log in to continue</button>
              </div>
            )}
            {user?.role === "READER" && (
              <div className="space-y-2">
                <p className="flex items-center gap-2 font-semibold"><FaBookmark aria-hidden className="text-brand" /> Your shelf</p>
                <div className="flex flex-wrap gap-2">
                  {STATUSES.map((s) => (
                    <button key={s} type="button" aria-pressed={summary?.myShelf === s}
                      onClick={() => run(() => api.shelve(olid, s, snapshot), `Moved to ${SHELF_LABEL[s]}.`)}
                      className={summary?.myShelf === s ? primaryButton : secondaryButton}>
                      {SHELF_LABEL[s]}
                    </button>
                  ))}
                  {summary?.myShelf && (
                    <button type="button" onClick={() => run(() => api.unshelve(olid), "Removed from your shelves.")} className={secondaryButton}>
                      <FaTrash aria-hidden /> Remove
                    </button>
                  )}
                </div>
              </div>
            )}
            {user?.role === "CURATOR" && (
              <div className="space-y-2">
                <label htmlFor="add-to-list" className="flex items-center gap-2 font-semibold"><FaListUl aria-hidden className="text-brand" /> Add to one of your lists</label>
                {myLists.length ? (
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <select id="add-to-list" value={listId} onChange={(e) => setListId(e.target.value)} className={`${inputClass} sm:max-w-sm`}>
                      <option value="">Choose a list</option>
                      {myLists.map((l) => (
                        <option key={l._id} value={l._id}>{l.title}{l.books.some((b) => b._id === olid) ? " (already added)" : ""}</option>
                      ))}
                    </select>
                    <button type="button" disabled={!listId} className={primaryButton}
                      onClick={() => run(() => api.addToList(listId, olid, snapshot), "Added to your list.")}>
                      <FaPlus aria-hidden /> Add
                    </button>
                  </div>
                ) : (
                  <p className="text-muted">You have no lists yet. <Link href="/lists/new" className="font-semibold text-brand hover:underline">Create one</Link>, then come back.</p>
                )}
              </div>
            )}
            {user?.role === "ADMIN" && <p className="text-muted">You are signed in as an admin. You can remove reviews below.</p>}
            {notice && <p className="mt-3 text-sm text-brand-dark" role="status">{notice}</p>}
            {error && <div className="mt-3"><ErrorBox message={error} /></div>}
          </div>

          {work.description && (
            <div>
              <h2 className="mb-1 font-semibold">About this book</h2>
              <p className="whitespace-pre-line break-words leading-relaxed">{work.description}</p>
            </div>
          )}
          {work.subjects.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {work.subjects.map((s) => (
                <Link key={s} href={`/search?criteria=${encodeURIComponent(s)}`} className="rounded-full bg-brand-soft px-3 py-1 text-sm text-brand-dark hover:underline">
                  {s}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      <Section id="reviews" title={`Reviews (${formatNumber(reviews.length)})`}>
        {canReview && (
          <form onSubmit={submitReview} className="mb-4 space-y-3 rounded-lg border border-line bg-white p-4">
            <p id="your-rating" className={labelClass}>{mine ? "Update your review" : "Write a review"}</p>
            <StarInput id="your-rating" value={rating} onChange={setRating} />
            <label htmlFor="review-text" className="sr-only">Your review</label>
            <textarea id="review-text" rows={4} value={text} onChange={(e) => setText(e.target.value)}
              placeholder="What did you think? No spoilers, please." className={inputClass} />
            <div className="flex flex-wrap gap-2">
              <button type="submit" className={primaryButton}>{mine ? "Update review" : "Post review"}</button>
              {mine && (
                <button type="button" className={secondaryButton}
                  onClick={() => run(async () => { await api.deleteReview(mine._id); setRating(0); setText(""); }, "Your review was deleted.")}>
                  <FaTrash aria-hidden /> Delete my review
                </button>
              )}
            </div>
          </form>
        )}
        {reviews.length ? (
          <div className="space-y-3">
            {reviews.map((r) => (
              <ReviewCard key={r._id} review={r} showBook={false}
                actions={user?.role === "ADMIN" ? (
                  <button type="button" className="flex items-center gap-1 text-sm text-red-700 hover:underline"
                    onClick={() => window.confirm("Remove this review?") && run(() => api.deleteReview(r._id), "Review removed.")}>
                    <FaTrash aria-hidden /> Remove
                  </button>
                ) : undefined} />
            ))}
          </div>
        ) : (
          <Empty>No one on Folio has reviewed this book yet.</Empty>
        )}
      </Section>

      <Section id="in-lists" title="In reading lists">
        {summary?.lists.length ? (
          <ul className="grid gap-3 sm:grid-cols-2">
            {summary.lists.map((l) => (
              <li key={l._id}>
                <Link href={`/lists/${l._id}`} className="block rounded-lg border border-line bg-white p-4 hover:border-brand">
                  <span className="block font-serif text-lg font-semibold">{l.title}</span>
                  <span className="text-sm text-muted">curated by {displayName(l.curator)}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <Empty>This book is not in any reading list yet.</Empty>
        )}
      </Section>
    </div>
  );
}
