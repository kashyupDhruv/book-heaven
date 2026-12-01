import { useState } from "react";
import { Star } from "lucide-react";

export function Stars({ value, size = 14 }: { value: number; size?: number }) {
  const pct = Math.max(0, Math.min(100, (value / 5) * 100));
  return (
    <span className="relative inline-flex align-middle" aria-label={`${value.toFixed(1)} out of 5 stars`} role="img">
      <span className="flex gap-0.5 text-[#d9c9a8]">
        {[0, 1, 2, 3, 4].map((i) => <Star key={i} size={size} fill="currentColor" strokeWidth={0} />)}
      </span>
      <span className="absolute inset-0 overflow-hidden flex gap-0.5 text-gold" style={{ width: pct + "%" }}>
        {[0, 1, 2, 3, 4].map((i) => <Star key={i} size={size} fill="currentColor" strokeWidth={0} className="shrink-0" />)}
      </span>
    </span>
  );
}

export function StarInput({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  return (
    <div className="flex gap-1" onMouseLeave={() => setHover(0)} role="radiogroup" aria-label="Your rating">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n} type="button" role="radio" aria-checked={value === n} aria-label={`${n} star${n > 1 ? "s" : ""}`}
          onMouseEnter={() => setHover(n)} onClick={() => onChange(n)}
          className="p-0.5 transition-transform hover:scale-125 active:scale-90 cursor-pointer"
        >
          <Star size={28} fill={n <= shown ? "#C49A45" : "transparent"} className={n <= shown ? "text-gold drop-shadow" : "text-[#b9a78a]"} />
        </button>
      ))}
    </div>
  );
}
