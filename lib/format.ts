import type { Role, ShelfStatus, User, UserLite } from "./types";

const dateFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" });
const numberFormat = new Intl.NumberFormat("en-US");

// Every date in Folio reads like "Dec 4, 2026".
export const formatDate = (value?: string | null) => (value ? dateFormat.format(new Date(value)) : "");
export const formatNumber = (n: number) => numberFormat.format(n);
// "1 book", "3 books"
export const plural = (n: number, word: string) => `${numberFormat.format(n)} ${word}${n === 1 ? "" : "s"}`;
export const formatRating = (n: number | null) => (n === null ? "No ratings" : n.toFixed(1));

export const displayName = (u: Pick<User, "firstName" | "lastName" | "username"> | UserLite) =>
  [u.firstName, u.lastName].filter(Boolean).join(" ").trim() || u.username;

export const initials = (u: Pick<User, "firstName" | "lastName" | "username"> | UserLite) => {
  const parts = [u.firstName, u.lastName].filter(Boolean);
  return (parts.length ? parts.map((p) => p![0]) : [u.username[0]]).join("").slice(0, 2).toUpperCase();
};

export const ROLE_LABEL: Record<Role, string> = { READER: "Reader", CURATOR: "Curator", ADMIN: "Admin" };

export const SHELF_LABEL: Record<ShelfStatus, string> = {
  WANT_TO_READ: "Want to read",
  READING: "Reading",
  READ: "Read",
};
