import Link from "next/link";
import { displayName, initials, ROLE_LABEL } from "@/lib/format";
import type { UserLite } from "@/lib/types";

// A whole-card link to someone's profile.
export default function UserChip({ user, sub }: { user: UserLite; sub?: string }) {
  return (
    <Link href={`/profile/${user._id}`} className="flex items-center gap-3 rounded-lg border border-line bg-white p-3 hover:border-brand">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand text-sm font-bold text-white">{initials(user)}</span>
      <span className="min-w-0">
        <span className="block truncate font-semibold">{displayName(user)}</span>
        <span className="block truncate text-sm text-muted">@{user.username} · {ROLE_LABEL[user.role]}{sub ? ` · ${sub}` : ""}</span>
      </span>
    </Link>
  );
}
