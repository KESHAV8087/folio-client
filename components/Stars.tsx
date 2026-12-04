"use client";
import { FaRegStar, FaStar, FaStarHalfStroke } from "react-icons/fa6";

export function Stars({ value, className = "" }: { value: number; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-0.5 text-gold ${className}`} aria-label={`${value.toFixed(1)} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) =>
        value >= i ? <FaStar key={i} aria-hidden /> : value >= i - 0.5 ? <FaStarHalfStroke key={i} aria-hidden /> : <FaRegStar key={i} aria-hidden />
      )}
    </span>
  );
}

// Large, labeled radio buttons so the whole star is a click target.
export function StarInput({ value, onChange, id }: { value: number; onChange: (v: number) => void; id: string }) {
  return (
    <div role="radiogroup" aria-labelledby={id} className="flex gap-1">
      {[1, 2, 3, 4, 5].map((i) => (
        <label key={i} className="cursor-pointer p-1 text-2xl text-gold" title={`${i} star${i > 1 ? "s" : ""}`}>
          <input type="radio" name={`${id}-stars`} value={i} checked={value === i} onChange={() => onChange(i)} className="sr-only" />
          {value >= i ? <FaStar aria-hidden /> : <FaRegStar aria-hidden />}
          <span className="sr-only">{i} star{i > 1 ? "s" : ""}</span>
        </label>
      ))}
    </div>
  );
}
