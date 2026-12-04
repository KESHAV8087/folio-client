"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FaMagnifyingGlass, FaPlus } from "react-icons/fa6";
import * as api from "@/lib/api";
import { displayName, formatDate, SHELF_LABEL } from "@/lib/format";
import { useSession } from "@/lib/session";
import type { Feed, ReadingList, Review, User } from "@/lib/types";
import BookTile from "@/components/BookTile";
import ListCard from "@/components/ListCard";
import ReviewCard from "@/components/ReviewCard";
import UserChip from "@/components/UserChip";
import { Empty, ErrorBox, Loading, Section, primaryButton } from "@/components/ui";


export default function Home() {
  const router = useRouter();
  const { user, ready } = useSession();
  const [criteria, setCriteria] = useState("");
  const [reviews, setReviews] = useState<Review[] | null>(null);
  const [members, setMembers] = useState<User[]>([]);
  const [lists, setLists] = useState<ReadingList[]>([]);
  const [feed, setFeed] = useState<Feed | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api.recentReviews({ limit: 6 }), api.listUsers({ limit: 6 }), api.lists({ limit: 4 })])
      .then(([r, m, l]) => {
        setReviews(r);
        setMembers(m);
        setLists(l);
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Could not load the latest activity."));
  }, []);

  useEffect(() => {
    if (!ready) return;
    if (user) api.feed().then(setFeed).catch(() => setFeed(null));
    else setFeed(null);
  }, [ready, user]);

  const search = (e: React.FormEvent) => {
    e.preventDefault();
    if (criteria.trim()) router.push(`/search?criteria=${encodeURIComponent(criteria.trim())}`);
  };

  return (
    <div className="space-y-12">
      <section className="rounded-2xl bg-brand px-6 py-10 text-white sm:px-10 sm:py-14">
        <h1 className="max-w-2xl font-serif text-4xl font-bold leading-tight sm:text-5xl">
          {user ? `Welcome back, ${displayName(user)}.` : "Find your next favorite book."}
        </h1>
        <p className="mt-3 max-w-2xl text-lg text-white/85">
          Folio searches millions of books from Open Library. Readers keep shelves and reviews, curators publish reading lists, and everyone can follow the people whose taste they trust.
        </p>
        <form onSubmit={search} role="search" className="mt-6 flex max-w-2xl flex-col gap-2 sm:flex-row">
          <label htmlFor="home-search" className="sr-only">Search books</label>
          <input id="home-search" value={criteria} onChange={(e) => setCriteria(e.target.value)} placeholder="Search by title, author, or subject"
            className="min-w-0 flex-1 rounded-md border-0 bg-white px-4 py-3 text-ink placeholder:text-stone-500" />
          <button type="submit" className="inline-flex items-center justify-center gap-2 rounded-md bg-gold px-5 py-3 font-semibold text-white hover:brightness-110">
            <FaMagnifyingGlass aria-hidden /> Search
          </button>
        </form>
        {!user && ready && (
          <p className="mt-4 text-white/85">
            <Link href="/register" className="font-semibold text-white underline">Create a free account</Link> to start your shelves.
          </p>
        )}
      </section>

      {error && <ErrorBox message={error} />}

      {user && feed && (
        <div className="space-y-10">
          {user.role === "READER" && (
            <Section id="your-shelf" title="On your shelves" action={<Link href="/profile#shelves" className="text-sm font-semibold text-brand hover:underline">All shelves</Link>}>
              {feed.myShelf.length ? (
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
                  {feed.myShelf.map((e) => (
                    <BookTile key={e._id} olid={e.book._id} title={e.book.title} authors={e.book.authors} coverId={e.book.coverId} year={e.book.firstPublishYear} badge={SHELF_LABEL[e.status]} />
                  ))}
                </div>
              ) : (
                <Empty>Your shelves are empty. Search for a book and add it to Want to read.</Empty>
              )}
            </Section>
          )}
          {user.role === "CURATOR" && (
            <Section id="your-lists" title="Your reading lists" action={<Link href="/lists/new" className={primaryButton}><FaPlus aria-hidden /> New list</Link>}>
              {feed.myLists.length ? (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {feed.myLists.map((l) => <ListCard key={l._id} list={{ ...l, curator: user }} />)}
                </div>
              ) : (
                <Empty>You have not published a list yet. Create one, then add books from any book page.</Empty>
              )}
            </Section>
          )}
          {user.role === "ADMIN" && (
            <Section id="admin" title="Moderation">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-white p-4">
                <p>Manage members, change roles, and moderate reviews.</p>
                <Link href="/admin" className={primaryButton}>Open admin dashboard</Link>
              </div>
            </Section>
          )}
          {user.role !== "ADMIN" && (
            <Section id="your-reviews" title="Your latest reviews">
              {feed.myReviews.length ? (
                <div className="grid gap-3 lg:grid-cols-2">
                  {feed.myReviews.map((r) => <ReviewCard key={r._id} review={{ ...r, user }} />)}
                </div>
              ) : (
                <Empty>You have not reviewed anything yet. Open any book and share what you thought.</Empty>
              )}
            </Section>
          )}
          <Section id="following" title="From people you follow">
            {feed.followingReviews.length || feed.followingLists.length ? (
              <div className="space-y-4">
                {feed.followingLists.length > 0 && (
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {feed.followingLists.map((l) => <ListCard key={l._id} list={l} />)}
                  </div>
                )}
                <div className="grid gap-3 lg:grid-cols-2">
                  {feed.followingReviews.map((r) => <ReviewCard key={r._id} review={r} />)}
                </div>
              </div>
            ) : (
              <Empty>
                {feed.followingCount === 0
                  ? "Follow readers and curators from their profiles to see their reviews and lists here."
                  : "The people you follow have not posted anything new yet."}
              </Empty>
            )}
          </Section>
        </div>
      )}

      <Section id="latest-reviews" title="Latest reviews">
        {reviews === null ? <Loading /> : reviews.length ? (
          <div className="grid gap-3 lg:grid-cols-2">
            {reviews.map((r) => <ReviewCard key={r._id} review={r} />)}
          </div>
        ) : (
          <Empty>No reviews yet. Be the first to review a book.</Empty>
        )}
      </Section>

      <div className="grid gap-10 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Section id="lists" title="Fresh reading lists">
            {lists.length ? (
              <div className="grid gap-4 sm:grid-cols-2">
                {lists.map((l) => <ListCard key={l._id} list={l} />)}
              </div>
            ) : (
              <Empty>Curators have not published lists yet.</Empty>
            )}
          </Section>
        </div>
        <Section id="members" title="Newest members">
          {members.length ? (
            <div className="space-y-2">
              {members.map((m) => <UserChip key={m._id} user={m} sub={`joined ${formatDate(m.createdAt)}`} />)}
            </div>
          ) : (
            <Empty>No members yet.</Empty>
          )}
        </Section>
      </div>
    </div>
  );
}
