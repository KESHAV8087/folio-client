"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import * as api from "@/lib/api";
import { useRequireUser } from "@/lib/session";
import { BackLink, ErrorBox, Loading, inputClass, labelClass, primaryButton } from "@/components/ui";

// Curators only: start a new reading list.
export default function NewList() {
  const router = useRouter();
  const { user, allowed } = useRequireUser(["CURATOR"]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (!user) return <Loading label="Checking your sign in…" />;
  if (!allowed) return <ErrorBox message="Only curators can create reading lists." />;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return setError("Give your list a title.");
    setBusy(true);
    try {
      const list = await api.createList(title.trim(), description.trim());
      router.push(`/lists/${list._id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create the list.");
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl">
      <BackLink href="/profile#lists">Back to your lists</BackLink>
      <form onSubmit={submit} className="space-y-4 rounded-xl border border-line bg-white p-6">
        <h1 className="font-serif text-3xl font-bold">New reading list</h1>
        <p className="text-muted">After creating it, open any book and use “Add to one of your lists”.</p>
        <div>
          <label htmlFor="list-title" className={labelClass}>Title</label>
          <input id="list-title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} placeholder="Cozy mysteries for rainy days" className={inputClass} />
        </div>
        <div>
          <label htmlFor="list-description" className={labelClass}>Description</label>
          <textarea id="list-description" rows={4} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Who is this list for and why these books?" className={inputClass} />
        </div>
        {error && <ErrorBox message={error} />}
        <button type="submit" disabled={busy} className={primaryButton}>{busy ? "Creating…" : "Create list"}</button>
      </form>
    </div>
  );
}
