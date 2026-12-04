"use client";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { FaMagnifyingGlass } from "react-icons/fa6";
import { searchBooks, PAGE_SIZE, type SearchResult } from "@/lib/openlibrary";
import { formatNumber } from "@/lib/format";
import BookTile from "@/components/BookTile";
import { Empty, ErrorBox, Loading, inputClass, primaryButton, secondaryButton } from "@/components/ui";

const SUGGESTIONS = ["Tolkien", "Pride and Prejudice", "space opera", "Agatha Christie", "Octavia Butler"];

// The search lives in the URL (/search?criteria=...&page=...), so a reload shows the same results.
function Search() {
  const router = useRouter();
  const params = useSearchParams();
  const criteria = params.get("criteria")?.trim() ?? "";
  const page = Math.max(1, Number(params.get("page")) || 1);
  const [input, setInput] = useState(criteria);
  const [results, setResults] = useState<SearchResult[] | null>(null);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => setInput(criteria), [criteria]);

  useEffect(() => {
    if (!criteria) {
      setResults(null);
      return;
    }
    let cancelled = false;
    setResults(null);
    setError("");
    searchBooks(criteria, page)
      .then((r) => {
        if (cancelled) return;
        setResults(r.results);
        setTotal(r.total);
      })
      .catch((e) => !cancelled && setError(e instanceof Error ? e.message : "Search failed."));
    return () => {
      cancelled = true;
    };
  }, [criteria, page, attempt]);

  const go = (q: string, p = 1) => {
    const next = new URLSearchParams({ criteria: q });
    if (p > 1) next.set("page", String(p));
    router.push(`/search?${next}`);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) go(input.trim());
  };

  const pages = Math.ceil(total / PAGE_SIZE);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold">Search books</h1>
        <p className="mt-1 text-muted">Results come live from Open Library. Open any book to see its details and what the Folio community thinks.</p>
      </div>
      <form onSubmit={submit} role="search" className="flex flex-col gap-2 sm:flex-row">
        <label htmlFor="search-criteria" className="sr-only">Title, author, or subject</label>
        <input id="search-criteria" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Title, author, or subject" className={`${inputClass} sm:flex-1`} />
        <button type="submit" className={primaryButton}><FaMagnifyingGlass aria-hidden /> Search</button>
      </form>

      {!criteria && (
        <div className="space-y-3">
          <p className="text-muted">Not sure where to start? Try one of these:</p>
          <div className="flex flex-wrap gap-2">
            {SUGGESTIONS.map((s) => (
              <button key={s} type="button" onClick={() => go(s)} className="rounded-full border border-line bg-white px-4 py-2 text-sm hover:border-brand">
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {criteria && error && <ErrorBox message={error} onRetry={() => setAttempt((a) => a + 1)} />}
      {criteria && !error && results === null && <Loading label={`Searching Open Library for “${criteria}”…`} />}
      {criteria && results && (
        <>
          <p className="flex flex-wrap justify-between gap-2 text-sm text-muted">
            <span>Results for <span className="font-semibold text-ink">“{criteria}”</span></span>
            <span className="tabular-nums">{formatNumber(total)} books found</span>
          </p>
          {results.length === 0 ? (
            <Empty>No books matched. Check the spelling or try fewer words.</Empty>
          ) : (
            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {results.map((b) => (
                <li key={b.olid}>
                  <BookTile olid={b.olid} title={b.title} authors={b.authors} coverId={b.coverId} year={b.firstPublishYear}
                    badge={b.editionCount ? `${formatNumber(b.editionCount)} editions` : undefined} />
                </li>
              ))}
            </ul>
          )}
          {pages > 1 && (
            <nav className="flex items-center justify-center gap-3" aria-label="Result pages">
              <button type="button" className={secondaryButton} disabled={page <= 1} onClick={() => go(criteria, page - 1)}>Previous</button>
              <span className="text-sm tabular-nums text-muted">Page {formatNumber(page)} of {formatNumber(pages)}</span>
              <button type="button" className={secondaryButton} disabled={page >= pages} onClick={() => go(criteria, page + 1)}>Next</button>
            </nav>
          )}
        </>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<Loading />}>
      <Search />
    </Suspense>
  );
}
