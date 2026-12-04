import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import SessionLoader from "@/components/SessionLoader";

export const metadata: Metadata = {
  title: "Folio · Find your next favorite book",
  description: "Search millions of books from Open Library, keep shelves, write reviews, and follow curated reading lists.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen">
        <SessionLoader />
        <Navbar />
        <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
        <footer className="border-t border-line py-6 text-center text-sm text-muted">
          Folio · Book data from <a href="https://openlibrary.org" className="text-brand hover:underline" target="_blank" rel="noreferrer">Open Library</a>
        </footer>
      </body>
    </html>
  );
}
