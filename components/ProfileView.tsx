"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FaPencil, FaPlus, FaUserCheck, FaUserPlus } from "react-icons/fa6";
import * as api from "@/lib/api";
import { displayName, formatDate, formatNumber, initials, ROLE_LABEL, SHELF_LABEL } from "@/lib/format";
import { useSession } from "@/lib/session";
import type { ReadingList, Review, ShelfEntry, ShelfStatus, User, UserLite } from "@/lib/types";
import BookTile from "./BookTile";
import ListCard from "./ListCard";
import PasswordInput from "./PasswordInput";
import ReviewCard from "./ReviewCard";
import UserChip from "./UserChip";
import { Empty, ErrorBox, Loading, Section, inputClass, labelClass, primaryButton, secondaryButton } from "./ui";

const SHELVES: ShelfStatus[] = ["READING", "WANT_TO_READ", "READ"];

function EditProfile({ user, onSaved, onCancel }: { user: User; onSaved: (u: User) => void; onCancel: () => void }) {
  const [form, setForm] = useState({
    firstName: user.firstName ?? "", lastName: user.lastName ?? "", email: user.email ?? "", phone: user.phone ?? "", bio: user.bio ?? "",
    favoriteGenres: (user.favoriteGenres ?? []).join(", "), readingGoal: String(user.readingGoal ?? 12),
    expertise: user.expertise ?? "", website: user.website ?? "", department: user.department ?? "", password: "",
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm({ ...form, [k]: e.target.value });

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) return setError("Enter a valid email or leave it blank.");
    if (form.password && form.password.length < 6) return setError("A new password needs at least 6 characters.");
    const changes: Partial<User> & { password?: string } = {
      firstName: form.firstName, lastName: form.lastName, email: form.email, phone: form.phone, bio: form.bio,
    };
    if (user.role === "READER") {
      changes.favoriteGenres = form.favoriteGenres.split(",").map((g) => g.trim()).filter(Boolean);
      changes.readingGoal = Math.max(0, Number(form.readingGoal) || 0);
    }
    if (user.role === "CURATOR") Object.assign(changes, { expertise: form.expertise, website: form.website });
    if (user.role === "ADMIN") changes.department = form.department;
    if (form.password) changes.password = form.password;
    setSaving(true);
    try {
      onSaved(await api.updateUser(user._id, changes));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save.");
      setSaving(false);
    }
  };

  const field = (id: keyof typeof form, label: string, placeholder: string, type = "text") => (
    <div>
      <label htmlFor={`edit-${id}`} className={labelClass}>{label}</label>
      <input id={`edit-${id}`} type={type} value={form[id]} onChange={set(id)} placeholder={placeholder}
        className={`${inputClass} ${type === "number" ? "text-right" : ""}`} />
    </div>
  );

  return (
    <form onSubmit={save} className="space-y-4 rounded-xl border border-line bg-white p-5" aria-label="Edit profile">
      <h2 className="font-serif text-xl font-semibold">Edit your profile</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="edit-username" className={labelClass}>Username (cannot change)</label>
          <input id="edit-username" value={user.username} readOnly disabled placeholder="username" className={`${inputClass} bg-paper text-muted`} />
        </div>
        <div>
          <label htmlFor="edit-password" className={labelClass}>New password</label>
          <PasswordInput id="edit-password" value={form.password} onChange={(v) => setForm({ ...form, password: v })} placeholder="leave blank to keep it" autoComplete="new-password" />
        </div>
        {field("firstName", "First name", "Jane")}
        {field("lastName", "Last name", "Doe")}
        {field("email", "Email (private)", "jane@example.com", "email")}
        {field("phone", "Phone (private)", "617-555-0123", "tel")}
        {user.role === "READER" && field("favoriteGenres", "Favorite genres", "Fantasy, Mystery")}
        {user.role === "READER" && field("readingGoal", "Books to read this year", "12", "number")}
        {user.role === "CURATOR" && field("expertise", "Expertise", "Classic science fiction")}
        {user.role === "CURATOR" && field("website", "Website", "https://example.com", "url")}
        {user.role === "ADMIN" && field("department", "Department", "Community")}
      </div>
      <div>
        <label htmlFor="edit-bio" className={labelClass}>About you</label>
        <textarea id="edit-bio" rows={3} value={form.bio} onChange={set("bio")} placeholder="What do you love to read?" className={inputClass} />
      </div>
      {error && <ErrorBox message={error} />}
      <div className="flex gap-2">
        <button type="submit" disabled={saving} className={primaryButton}>{saving ? "Saving…" : "Save changes"}</button>
        <button type="button" onClick={onCancel} className={secondaryButton}>Cancel</button>
      </div>
    </form>
  );
}

export default function ProfileView({ userId, own }: { userId: string; own: boolean }) {
  const router = useRouter();
  const { user: me, setUser: setMe } = useSession();
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [shelf, setShelf] = useState<ShelfEntry[]>([]);
  const [userLists, setUserLists] = useState<ReadingList[]>([]);
  const [followerList, setFollowerList] = useState<UserLite[]>([]);
  const [followingList, setFollowingList] = useState<UserLite[]>([]);
  const [saved, setSaved] = useState(false);

  const load = useCallback(async () => {
    try {
      const u = await api.getUser(userId);
      setUser(u);
      const [r, fs, fg] = await Promise.all([
        api.recentReviews({ user: userId, limit: 50 }), api.followers(userId), api.following(userId),
      ]);
      setReviews(r);
      setFollowerList(fs);
      setFollowingList(fg);
      setShelf(u.role === "READER" ? await api.shelves(userId) : []);
      setUserLists(u.role === "CURATOR" ? await api.lists({ curator: userId, limit: 50 }) : []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load this profile.");
    }
  }, [userId]);

  useEffect(() => {
    load();
  }, [load]);

  if (error) return <ErrorBox message={error} />;
  if (!user) return <Loading label="Loading profile…" />;

  const amFollowing = !!me && followerList.some((f) => f._id === me._id);
  const toggleFollow = async () => {
    if (!me) return router.push(`/login?next=${encodeURIComponent(`/profile/${userId}`)}`);
    try {
      if (amFollowing) await api.unfollow(userId);
      else await api.follow(userId);
      setFollowerList(await api.followers(userId));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not update follow.");
    }
  };

  const stats: [string, number, string][] = [
    ["Followers", followerList.length, "#followers"],
    ["Following", followingList.length, "#following"],
    ["Reviews", reviews.length, "#reviews"],
  ];
  if (user.role === "READER") stats.push(["Books shelved", shelf.length, "#shelves"]);
  if (user.role === "CURATOR") stats.push(["Lists", userLists.length, "#lists"]);
  const readCount = shelf.filter((s) => s.status === "READ").length;

  return (
    <div className="space-y-10">
      <section className="rounded-xl border border-line bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
          <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-brand font-serif text-3xl font-bold text-white">{initials(user)}</span>
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-serif text-3xl font-bold">{displayName(user)}</h1>
              <span className="rounded bg-brand-soft px-2 py-0.5 text-sm font-semibold text-brand-dark">{ROLE_LABEL[user.role]}</span>
              {own && <span className="text-sm text-muted">This is you</span>}
            </div>
            <p className="text-muted">@{user.username} · member since {formatDate(user.createdAt)}</p>
            {user.bio && <p className="max-w-2xl whitespace-pre-line">{user.bio}</p>}
            <dl className="grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
              {user.role === "READER" && (
                <>
                  <div><dt className="inline font-semibold">Favorite genres: </dt><dd className="inline">{user.favoriteGenres?.length ? user.favoriteGenres.join(", ") : "None yet"}</dd></div>
                  <div><dt className="inline font-semibold">Reading goal: </dt><dd className="inline tabular-nums">{formatNumber(readCount)} of {formatNumber(user.readingGoal ?? 0)} books read</dd></div>
                </>
              )}
              {user.role === "CURATOR" && (
                <>
                  <div><dt className="inline font-semibold">Expertise: </dt><dd className="inline">{user.expertise || "Not set"}</dd></div>
                  {user.website && <div><dt className="inline font-semibold">Website: </dt><dd className="inline"><a href={user.website} target="_blank" rel="noreferrer" className="text-brand hover:underline">{user.website}</a></dd></div>}
                </>
              )}
              {user.role === "ADMIN" && (
                <div><dt className="inline font-semibold">Department: </dt><dd className="inline">{user.department}</dd></div>
              )}
              {user.email !== undefined && <div><dt className="inline font-semibold">Email: </dt><dd className="inline">{user.email || "Not set"}</dd></div>}
              {user.phone !== undefined && <div><dt className="inline font-semibold">Phone: </dt><dd className="inline">{user.phone || "Not set"}</dd></div>}
            </dl>
            {own && <p className="text-xs text-muted">Your email and phone are private. Other visitors cannot see them.</p>}
          </div>
          <div className="flex shrink-0 gap-2">
            {own ? (
              !editing && <button type="button" onClick={() => setEditing(true)} className={secondaryButton}><FaPencil aria-hidden /> Edit profile</button>
            ) : (
              <button type="button" onClick={toggleFollow} className={amFollowing ? secondaryButton : primaryButton}>
                {amFollowing ? <><FaUserCheck aria-hidden /> Following</> : <><FaUserPlus aria-hidden /> Follow</>}
              </button>
            )}
          </div>
        </div>
        <nav aria-label="Profile sections" className="mt-5 grid grid-cols-2 gap-2 border-t border-line pt-4 sm:grid-cols-4">
          {stats.map(([label, n, href]) => (
            <a key={label} href={href} className="rounded-lg p-2 hover:bg-paper">
              <span className="block text-sm text-muted">{label}</span>
              <span className="block text-right text-2xl font-semibold tabular-nums">{formatNumber(n)}</span>
            </a>
          ))}
        </nav>
      </section>

      {saved && <p className="rounded-md bg-brand-soft p-3 text-brand-dark" role="status">Profile saved.</p>}
      {own && editing && (
        <EditProfile user={user} onCancel={() => setEditing(false)}
          onSaved={(u) => {
            setUser(u);
            setMe(u);
            setEditing(false);
            setSaved(true);
          }} />
      )}

      {user.role === "READER" && (
        <Section id="shelves" title="Shelves">
          <div className="space-y-6">
            {SHELVES.map((status) => {
              const items = shelf.filter((s) => s.status === status);
              return (
                <div key={status}>
                  <h3 className="mb-2 flex justify-between font-semibold">
                    <span>{SHELF_LABEL[status]}</span><span className="tabular-nums text-muted">{formatNumber(items.length)}</span>
                  </h3>
                  {items.length ? (
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-6">
                      {items.map((e) => (
                        <BookTile key={e._id} olid={e.book._id} title={e.book.title} authors={e.book.authors} coverId={e.book.coverId} year={e.book.firstPublishYear} />
                      ))}
                    </div>
                  ) : (
                    <Empty>Nothing here yet.{own && <> <Link href="/search" className="font-semibold text-brand hover:underline">Find a book</Link>.</>}</Empty>
                  )}
                </div>
              );
            })}
          </div>
        </Section>
      )}

      {user.role === "CURATOR" && (
        <Section id="lists" title="Reading lists" action={own ? <Link href="/lists/new" className={primaryButton}><FaPlus aria-hidden /> New list</Link> : undefined}>
          {userLists.length ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {userLists.map((l) => <ListCard key={l._id} list={l} />)}
            </div>
          ) : (
            <Empty>No lists published yet.</Empty>
          )}
        </Section>
      )}

      <Section id="reviews" title="Reviews">
        {reviews.length ? (
          <div className="grid gap-3 lg:grid-cols-2">
            {reviews.map((r) => <ReviewCard key={r._id} review={r} />)}
          </div>
        ) : (
          <Empty>No reviews yet.</Empty>
        )}
      </Section>

      <div className="grid gap-10 md:grid-cols-2">
        <Section id="following" title="Following">
          {followingList.length ? (
            <div className="space-y-2">{followingList.map((u) => <UserChip key={u._id} user={u} />)}</div>
          ) : (
            <Empty>Not following anyone yet.</Empty>
          )}
        </Section>
        <Section id="followers" title="Followers">
          {followerList.length ? (
            <div className="space-y-2">{followerList.map((u) => <UserChip key={u._id} user={u} />)}</div>
          ) : (
            <Empty>No followers yet.</Empty>
          )}
        </Section>
      </div>
    </div>
  );
}
