import type {
  Book, BookSnapshot, BookSummary, Feed, ReadingList, Review, Role, ShelfEntry, ShelfStatus, User, UserLite,
} from "./types";

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

// All calls go to /api on this site; next.config.ts forwards them to the Express server.
const qs = (q: URLSearchParams) => (q.toString() ? `?${q}` : "");

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch(`/api${path}`, {
    method,
    credentials: "include",
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  if (!res.ok) {
    const message =
      data && typeof data === "object" && "message" in data
        ? String((data as { message: unknown }).message)
        : `Something went wrong (${res.status})`;
    throw new ApiError(res.status, message);
  }
  return data as T;
}

// Account
export const register = (data: Partial<User> & { password: string }) => request<User>("POST", "/users/register", data);
export const login = (username: string, password: string) => request<User>("POST", "/users/login", { username, password });
export const logout = () => request<{ ok: boolean }>("POST", "/users/logout");
export const session = () => request<User | null>("GET", "/users/session");

// People
export const getUser = (uid: string) => request<User>("GET", `/users/${uid}`);
export const listUsers = (opts: { limit?: number; role?: Role } = {}) => {
  const q = new URLSearchParams();
  if (opts.limit) q.set("limit", String(opts.limit));
  if (opts.role) q.set("role", opts.role);
  return request<User[]>("GET", `/users${qs(q)}`);
};
export const updateUser = (uid: string, changes: Partial<User> & { password?: string }) =>
  request<User>("PUT", `/users/${uid}`, changes);
export const changeRole = (uid: string, role: Role) => request<User>("PUT", `/users/${uid}/role`, { role });
export const deleteUser = (uid: string) => request<unknown>("DELETE", `/users/${uid}`);
export const followers = (uid: string) => request<UserLite[]>("GET", `/users/${uid}/followers`);
export const following = (uid: string) => request<UserLite[]>("GET", `/users/${uid}/following`);
export const follow = (uid: string) => request<{ following: boolean }>("POST", `/users/${uid}/follow`);
export const unfollow = (uid: string) => request<{ following: boolean }>("DELETE", `/users/${uid}/follow`);

// Books, reviews, shelves
export const bookSummary = (olid: string) => request<BookSummary>("GET", `/books/${olid}`);
export const bookReviews = (olid: string) => request<Review[]>("GET", `/books/${olid}/reviews`);
export const recentReviews = (opts: { limit?: number; user?: string } = {}) => {
  const q = new URLSearchParams();
  if (opts.limit) q.set("limit", String(opts.limit));
  if (opts.user) q.set("user", opts.user);
  return request<Review[]>("GET", `/reviews${qs(q)}`);
};
export const saveReview = (olid: string, rating: number, text: string, book: BookSnapshot) =>
  request<Review>("POST", `/books/${olid}/reviews`, { rating, text, book });
export const deleteReview = (rid: string) => request<unknown>("DELETE", `/reviews/${rid}`);
export const shelves = (uid: string) => request<ShelfEntry[]>("GET", `/users/${uid}/shelves`);
export const shelve = (olid: string, status: ShelfStatus, book: BookSnapshot) =>
  request<ShelfEntry>("PUT", `/users/current/shelves/${olid}`, { status, book });
export const unshelve = (olid: string) => request<unknown>("DELETE", `/users/current/shelves/${olid}`);

// Reading lists
export const lists = (opts: { curator?: string; book?: string; limit?: number } = {}) => {
  const q = new URLSearchParams();
  if (opts.curator) q.set("curator", opts.curator);
  if (opts.book) q.set("book", opts.book);
  if (opts.limit) q.set("limit", String(opts.limit));
  return request<ReadingList[]>("GET", `/lists${qs(q)}`);
};
export const getList = (lid: string) => request<ReadingList>("GET", `/lists/${lid}`);
export const createList = (title: string, description: string) => request<ReadingList>("POST", "/lists", { title, description });
export const updateList = (lid: string, changes: { title?: string; description?: string }) =>
  request<ReadingList>("PUT", `/lists/${lid}`, changes);
export const deleteList = (lid: string) => request<unknown>("DELETE", `/lists/${lid}`);
export const addToList = (lid: string, olid: string, book: BookSnapshot) =>
  request<ReadingList>("POST", `/lists/${lid}/books`, { olid, book });
export const removeFromList = (lid: string, olid: string) => request<ReadingList>("DELETE", `/lists/${lid}/books/${olid}`);

export const feed = () => request<Feed>("GET", "/feed");

export const bookId = (book: Book | string) => (typeof book === "string" ? book : book._id);
