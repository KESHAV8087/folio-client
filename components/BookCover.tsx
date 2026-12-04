import { FaBookOpen } from "react-icons/fa6";
import { coverUrl } from "@/lib/openlibrary";

// Covers come from covers.openlibrary.org; books without one get a placeholder.
export default function BookCover({
  coverId,
  title,
  size = "M",
  className = "",
}: {
  coverId: number | null | undefined;
  title: string;
  size?: "S" | "M" | "L";
  className?: string;
}) {
  const url = coverUrl(coverId, size);
  return (
    <div className={`relative aspect-[2/3] overflow-hidden rounded-md bg-brand-soft shadow-sm ${className}`}>
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt={`Cover of ${title}`} loading="lazy" className="h-full w-full object-cover" />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-2 text-center text-brand">
          <FaBookOpen aria-hidden className="text-2xl" />
          <span className="line-clamp-3 text-xs font-semibold">{title}</span>
        </div>
      )}
    </div>
  );
}
