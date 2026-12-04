import Link from "next/link";

export function Section({ id, title, action, children }: { id?: string; title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={id ? `${id}-title` : undefined} className="scroll-mt-24">
      <div className="mb-3 flex items-end justify-between gap-3">
        <h2 id={id ? `${id}-title` : undefined} className="font-serif text-2xl font-semibold">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="rounded-lg border border-dashed border-line bg-white/60 p-4 text-muted">{children}</p>;
}

export function ErrorBox({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="flex flex-wrap items-center gap-3 rounded-lg border border-red-300 bg-red-50 p-3 text-red-800">
      <span>{message}</span>
      {onRetry && (
        <button type="button" onClick={onRetry} className="rounded-md border border-red-300 bg-white px-3 py-1 text-sm">Try again</button>
      )}
    </div>
  );
}

export function Loading({ label = "Loading…" }: { label?: string }) {
  return <p className="py-8 text-center text-muted" aria-live="polite">{label}</p>;
}

export function BackLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="mb-4 inline-flex items-center gap-2 text-sm text-brand hover:underline">
      ← {children}
    </Link>
  );
}

export const inputClass =
  "w-full rounded-md border border-line bg-white px-3 py-2 placeholder:text-stone-400 focus:border-brand focus:outline-none";
export const labelClass = "mb-1 block text-sm font-semibold";
export const primaryButton =
  "inline-flex items-center justify-center gap-2 rounded-md bg-brand px-4 py-2 font-semibold text-white hover:bg-brand-dark disabled:opacity-60";
export const secondaryButton =
  "inline-flex items-center justify-center gap-2 rounded-md border border-line bg-white px-4 py-2 font-medium hover:border-brand disabled:opacity-60";
