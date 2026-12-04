"use client";
import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FaTrash } from "react-icons/fa6";
import * as api from "@/lib/api";
import { displayName, formatDate, formatNumber, ROLE_LABEL } from "@/lib/format";
import { useRequireUser } from "@/lib/session";
import type { Review, Role, User } from "@/lib/types";
import ReviewCard from "@/components/ReviewCard";
import { Empty, ErrorBox, Loading, Section } from "@/components/ui";

const ROLES: Role[] = ["READER", "CURATOR", "ADMIN"];

function AdminDashboard() {
  const router = useRouter();
  const params = useSearchParams();
  const roleFilter = (params.get("role") as Role | null) ?? null;
  const { user, allowed } = useRequireUser(["ADMIN"]);
  const [users, setUsers] = useState<User[] | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const [u, r] = await Promise.all([api.listUsers(), api.recentReviews({ limit: 20 })]);
      setUsers(u);
      setReviews(r);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load the dashboard.");
    }
  }, []);

  useEffect(() => {
    if (allowed) load();
  }, [allowed, load]);

  if (!user) return <Loading label="Checking your sign in…" />;
  if (!allowed) return <ErrorBox message="This page is for admins only." />;
  if (!users) return error ? <ErrorBox message={error} onRetry={load} /> : <Loading label="Loading dashboard…" />;

  const run = async (action: () => Promise<unknown>) => {
    setError("");
    try {
      await action();
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    }
  };

  const counts = ROLES.map((r) => [r, users.filter((u) => u.role === r).length] as const);
  const shown = roleFilter ? users.filter((u) => u.role === roleFilter) : users;
  const setFilter = (r: Role | null) => router.push(r ? `/admin?role=${r}` : "/admin");

  return (
    <div className="space-y-10">
      <div>
        <h1 className="font-serif text-3xl font-bold">Admin dashboard</h1>
        <p className="mt-1 text-muted">Manage members and roles, and moderate reviews.</p>
      </div>

      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[["Members", users.length] as const, ...counts.map(([r, n]) => [`${ROLE_LABEL[r]}s`, n] as const)].map(([label, n]) => (
          <div key={label} className="rounded-lg border border-line bg-white p-4">
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="text-right text-2xl font-semibold tabular-nums">{formatNumber(n)}</dd>
          </div>
        ))}
      </dl>

      {error && <ErrorBox message={error} />}

      <Section id="members" title="Members">
        <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Filter by role">
          {[null, ...ROLES].map((r) => (
            <button key={r ?? "all"} type="button" aria-pressed={roleFilter === r} onClick={() => setFilter(r)}
              className={`rounded-full border px-3 py-1 text-sm ${roleFilter === r ? "border-brand bg-brand text-white" : "border-line bg-white hover:border-brand"}`}>
              {r ? `${ROLE_LABEL[r]}s` : "Everyone"}
            </button>
          ))}
        </div>
        <div className="overflow-x-auto rounded-lg border border-line bg-white">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-line bg-paper">
              <tr>
                <th className="p-3">Member</th>
                <th className="p-3">Email</th>
                <th className="p-3 text-right">Joined</th>
                <th className="p-3">Role</th>
                <th className="p-3"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {shown.map((u) => (
                <tr key={u._id} className="border-b border-line last:border-0">
                  <td className="p-3">
                    <Link href={`/profile/${u._id}`} className="font-semibold text-brand hover:underline">{displayName(u)}</Link>
                    <span className="block text-muted">@{u.username}</span>
                  </td>
                  <td className="p-3">{u.email || <span className="text-muted">Not set</span>}</td>
                  <td className="p-3 text-right tabular-nums">{formatDate(u.createdAt)}</td>
                  <td className="p-3">
                    <label htmlFor={`role-${u._id}`} className="sr-only">Role for {u.username}</label>
                    <select id={`role-${u._id}`} value={u.role} disabled={u._id === user._id}
                      onChange={(e) => run(() => api.changeRole(u._id, e.target.value as Role))}
                      className="rounded-md border border-line bg-white px-2 py-1 disabled:opacity-60">
                      {ROLES.map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
                    </select>
                  </td>
                  <td className="p-3 text-right">
                    {u._id !== user._id && (
                      <button type="button" className="inline-flex items-center gap-1 text-red-700 hover:underline"
                        onClick={() => window.confirm(`Delete ${u.username} and everything they created?`) && run(() => api.deleteUser(u._id))}>
                        <FaTrash aria-hidden /> Delete
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section id="moderation" title="Recent reviews">
        {reviews.length ? (
          <div className="space-y-3">
            {reviews.map((r) => (
              <ReviewCard key={r._id} review={r}
                actions={
                  <button type="button" className="flex items-center gap-1 text-sm text-red-700 hover:underline"
                    onClick={() => window.confirm("Remove this review?") && run(() => api.deleteReview(r._id))}>
                    <FaTrash aria-hidden /> Remove
                  </button>
                } />
            ))}
          </div>
        ) : (
          <Empty>No reviews to moderate.</Empty>
        )}
      </Section>
    </div>
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<Loading />}>
      <AdminDashboard />
    </Suspense>
  );
}
