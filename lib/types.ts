export type Role = "READER" | "CURATOR" | "ADMIN";

export type User = {
  _id: string;
  username: string;
  firstName: string;
  lastName: string;
  role: Role;
  bio?: string;
  email?: string; // only for yourself and admins
  phone?: string; // only for yourself and admins
  createdAt?: string;
  favoriteGenres?: string[];
  readingGoal?: number;
  expertise?: string;
  website?: string;
  department?: string;
  moderatorSince?: string;
};

export type UserLite = Pick<User, "_id" | "username" | "firstName" | "lastName" | "role"> & { bio?: string };

export type Book = {
  _id: string; // Open Library work id
  title: string;
  authors: string[];
  coverId: number | null;
  firstPublishYear: number | null;
};

export type BookSnapshot = Omit<Book, "_id">;

export type Review = {
  _id: string;
  book: Book | string;
  user: UserLite;
  rating: number;
  text: string;
  createdAt: string;
  updatedAt: string;
};

export type ShelfStatus = "WANT_TO_READ" | "READING" | "READ";

export type ShelfEntry = { _id: string; book: Book; status: ShelfStatus; updatedAt: string };

export type ReadingList = {
  _id: string;
  curator: UserLite;
  title: string;
  description: string;
  books: Book[];
  createdAt: string;
  updatedAt: string;
};

export type BookSummary = {
  book: Book | null;
  reviewCount: number;
  averageRating: number | null;
  shelfCounts: Record<ShelfStatus, number>;
  myShelf: ShelfStatus | null;
  lists: ReadingList[];
};

export type Feed = {
  followingCount: number;
  myReviews: Review[];
  myShelf: ShelfEntry[];
  myLists: ReadingList[];
  followingReviews: Review[];
  followingLists: ReadingList[];
};
