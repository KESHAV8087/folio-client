"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { FaPencil, FaTrash } from "react-icons/fa6";
import * as api from "@/lib/api";
import { displayName, formatDate, plural } from "@/lib/format";
import { useSession } from "@/lib/session";
import type { ReadingList } from "@/lib/types";
import BookTile from "@/components/BookTile";
import { BackLink, Empty, ErrorBox, Loading, inputClass, labelClass, primaryButton, secondaryButton } from "@/components/ui";

export default function ListPage() {
  const { lid } = useParams<{ lid: string }>();
  const router = useRouter();
  const { user } = useSession();
  const [list, setList] = useState<ReadingList | null>(null);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const load = useCallback(async () => {
    try {
      setList(await api.getList(lid));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load this list.");
    }
  }, [lid]);

  useEffect(() => {
    load();
  }, [load]);

  if (error && !list) return <><BackLink href="/">Back to home</BackLink><ErrorBox message={error} /></>;
  if (!list) return <Loading label="Loading list…" />;

  const isOwner = user?._id === list.curator._id;
  const canDelete = isOwner || user?.role === "ADMIN";
  const run = async (action: () => Promise<unknown>) => {
    setError("");
    try {
      await action();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    }
  };

  return (
    <div className="space-y-8">
      <BackLink href={isOwner ? "/profile#lists" : `/profile/${list.curator._id}#lists`}>
        {isOwner ? "Back to your lists" : `More lists by ${displayName(list.curator)}`}
      </BackLink>

      {editing ? (
        <form className="space-y-3 rounded-xl border border-line bg-white p-5"
          onSubmit={(e) => {
            e.preventDefault();
            if (!title.trim()) return setError("Give your list a title.");
            run(async () => {
              setList(await api.updateList(lid, { title: title.trim(), description }));
              setEditing(false);
            });
          }}>
          <div>
            <label htmlFor="edit-list-title" className={labelClass}>Title</label>
            <input id="edit-list-title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} placeholder="List title" className={inputClass} />
          </div>
          <div>
            <label htmlFor="edit-list-description" className={labelClass}>Description</label>
            <textarea id="edit-list-description" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What is this list about?" className={inputClass} />
          </div>
          <div className="flex gap-2">
            <button type="submit" className={primaryButton}>Save</button>
            <button type="button" onClick={() => setEditing(false)} className={secondaryButton}>Cancel</button>
          </div>
        </form>
      ) : (
        <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <h1 className="font-serif text-3xl font-bold sm:text-4xl">{list.title}</h1>
            <p className="mt-1 text-muted">
              Curated by <Link href={`/profile/${list.curator._id}`} className="font-semibold text-brand hover:underline">{displayName(list.curator)}</Link>
              {" · "}updated {formatDate(list.updatedAt)}
              {" · "}<span className="tabular-nums">{plural(list.books.length, "book")}</span>
            </p>
            {list.description && <p className="mt-3 max-w-2xl whitespace-pre-line">{list.description}</p>}
          </div>
          <div className="flex shrink-0 gap-2">
            {isOwner && (
              <button type="button" className={secondaryButton} onClick={() => { setTitle(list.title); setDescription(list.description); setEditing(true); }}>
                <FaPencil aria-hidden /> Edit
              </button>
            )}
            {canDelete && (
              <button type="button" className={secondaryButton}
                onClick={() => window.confirm("Delete this list?") && run(async () => { await api.deleteList(lid); router.push(isOwner ? "/profile#lists" : "/"); })}>
                <FaTrash aria-hidden /> Delete
              </button>
            )}
          </div>
        </header>
      )}

      {error && <ErrorBox message={error} />}

      {list.books.length ? (
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {list.books.map((b) => (
            <li key={b._id} className="flex flex-col">
              <BookTile olid={b._id} title={b.title} authors={b.authors} coverId={b.coverId} year={b.firstPublishYear} />
              {isOwner && (
                <button type="button" className="mx-2 mb-2 rounded-md border border-line bg-white px-2 py-1 text-sm text-red-700 hover:border-red-400"
                  onClick={() => run(async () => setList(await api.removeFromList(lid, b._id)))}>
                  Remove
                </button>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <Empty>
          This list is empty.{isOwner && <> <Link href="/search" className="font-semibold text-brand hover:underline">Search for books</Link> and use “Add to one of your lists” on a book page.</>}
        </Empty>
      )}
    </div>
  );
}
