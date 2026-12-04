// Open Library (https://openlibrary.org/developers/api), reached through the /ol rewrite in next.config.ts.
const OL = "/ol";

export type SearchResult = {
  olid: string;
  title: string;
  authors: string[];
  firstPublishYear: number | null;
  coverId: number | null;
  editionCount: number | null;
};

export type WorkDetails = {
  olid: string;
  title: string;
  description: string;
  subjects: string[];
  coverId: number | null;
  firstPublishDate: string | null;
  firstPublishYear: number | null;
  authors: { key: string; name: string }[];
};

export class NotFoundError extends Error {}

type SearchDoc = {
  key?: string;
  title?: string;
  author_name?: string[];
  first_publish_year?: number;
  cover_i?: number;
  edition_count?: number;
};

export const PAGE_SIZE = 20;

export async function searchBooks(criteria: string, page = 1): Promise<{ total: number; results: SearchResult[] }> {
  const params = new URLSearchParams({
    q: criteria,
    page: String(page),
    limit: String(PAGE_SIZE),
    fields: "key,title,author_name,first_publish_year,cover_i,edition_count",
  });
  const res = await fetch(`${OL}/search.json?${params}`);
  if (!res.ok) throw new Error("Open Library did not answer. Please try again.");
  const data = (await res.json()) as { numFound?: number; docs?: SearchDoc[] };
  const results = (data.docs ?? [])
    .filter((d) => typeof d.key === "string" && d.key.startsWith("/works/"))
    .map((d) => ({
      olid: String(d.key).replace("/works/", ""),
      title: d.title ?? "Untitled",
      authors: d.author_name ?? [],
      firstPublishYear: d.first_publish_year ?? null,
      coverId: d.cover_i ?? null,
      editionCount: d.edition_count ?? null,
    }));
  return { total: data.numFound ?? results.length, results };
}

type WorkJson = {
  type?: { key?: string };
  location?: string;
  title?: string;
  description?: string | { value?: string };
  subjects?: string[];
  covers?: number[];
  first_publish_date?: string;
  authors?: { author?: { key?: string } }[];
};

async function fetchWork(path: string, hops = 0): Promise<WorkJson> {
  const res = await fetch(`${OL}${path}.json`);
  if (res.status === 404) throw new NotFoundError("That book was not found on Open Library.");
  if (!res.ok) throw new Error("Open Library did not answer. Please try again.");
  const work = (await res.json()) as WorkJson;
  // Merged works redirect to their new id.
  if (work.type?.key === "/type/redirect" && work.location && hops < 3) return fetchWork(work.location, hops + 1);
  return work;
}

export async function getWork(olid: string): Promise<WorkDetails> {
  const work = await fetchWork(`/works/${olid}`);
  const description = typeof work.description === "string" ? work.description : work.description?.value ?? "";
  const authorKeys = (work.authors ?? [])
    .map((a) => a.author?.key)
    .filter((k): k is string => typeof k === "string")
    .slice(0, 5);
  const authors = await Promise.all(
    authorKeys.map(async (key) => {
      try {
        const res = await fetch(`${OL}${key}.json`);
        const author = (await res.json()) as { name?: string };
        return { key: key.replace("/authors/", ""), name: author.name ?? "Unknown author" };
      } catch {
        return null;
      }
    })
  );
  const yearMatch = (work.first_publish_date ?? "").match(/\d{4}/);
  return {
    olid,
    title: work.title ?? "Untitled",
    description: description.replace(/\r\n/g, "\n").trim(),
    subjects: (work.subjects ?? []).slice(0, 12),
    coverId: (work.covers ?? []).find((c) => c > 0) ?? null,
    firstPublishDate: work.first_publish_date ?? null,
    firstPublishYear: yearMatch ? Number(yearMatch[0]) : null,
    authors: authors.filter((a): a is { key: string; name: string } => a !== null),
  };
}

export const coverUrl = (coverId: number | null | undefined, size: "S" | "M" | "L" = "M") =>
  coverId ? `https://covers.openlibrary.org/b/id/${coverId}-${size}.jpg` : null;
