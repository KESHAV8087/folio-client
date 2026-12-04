import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-lg py-16 text-center">
      <h1 className="font-serif text-4xl font-bold">Page not found</h1>
      <p className="mt-2 text-muted">That page does not exist. Let us get you back on track.</p>
      <div className="mt-6 flex justify-center gap-3">
        <Link href="/" className="rounded-md bg-brand px-4 py-2 font-semibold text-white">Go home</Link>
        <Link href="/search" className="rounded-md border border-line bg-white px-4 py-2">Search books</Link>
      </div>
    </div>
  );
}
