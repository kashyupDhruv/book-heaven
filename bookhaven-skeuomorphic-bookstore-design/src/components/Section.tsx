import { useRef } from "react";
import type { ReactNode } from "react";
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";
import type { Book, Category } from "../types";
import { BookCard } from "./BookCard";
import { Reveal } from "./Reveal";
import { CategoryIcon } from "./icons";
import { COVER_COLORS } from "../lib/format";

export function SectionHeader({ eyebrow, title, subtitle, to, cta = "View all" }: { eyebrow?: string; title: string; subtitle?: string; to?: string; cta?: string }) {
  return (
    <Reveal className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        {eyebrow && <span className="plaque mb-2">{eyebrow}</span>}
        <h2 className="font-display emboss-text text-[1.7rem] font-bold leading-tight text-walnut sm:text-4xl">{title}</h2>
        {subtitle && <p className="mt-1 max-w-xl text-sm text-ink-soft sm:text-base">{subtitle}</p>}
      </div>
      {to && (
        <a href={"#" + to} className="btn btn-paper btn-sm">{cta} <ArrowRight size={15} /></a>
      )}
    </Reveal>
  );
}

export function ShelfRow({ books }: { books: Book[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const scroll = (dir: number) => ref.current?.scrollBy({ left: dir * Math.max(260, ref.current.clientWidth * 0.8), behavior: "smooth" });
  return (
    <div className="relative">
      <button onClick={() => scroll(-1)} aria-label="Scroll left" className="btn-icon on-wood absolute -left-2 top-[40%] z-10 hidden md:flex"><ChevronLeft size={20} /></button>
      <button onClick={() => scroll(1)} aria-label="Scroll right" className="btn-icon on-wood absolute -right-2 top-[40%] z-10 hidden md:flex"><ChevronRight size={20} /></button>
      <div ref={ref} className="no-scrollbar -mx-2 flex snap-x snap-mandatory gap-4 overflow-x-auto px-2 pb-6 pt-2">
        {books.map((b, i) => (
          <div key={b.id} className="w-[178px] shrink-0 snap-start sm:w-[220px]">
            <BookCard book={b} index={i} />
          </div>
        ))}
      </div>
      <div className="plank -mt-4" />
    </div>
  );
}

export function PageBanner({ title, subtitle, eyebrow, children }: { title: string; subtitle?: string; eyebrow?: string; children?: ReactNode }) {
  return (
    <div className="wood brass-edge relative overflow-hidden">
      <div className="absolute inset-0 opacity-30" style={{ background: "radial-gradient(600px 200px at 80% 0%, rgba(255,214,120,.6), transparent 70%)" }} />
      <div className="relative mx-auto max-w-[1320px] px-5 py-8 sm:py-10">
        {eyebrow && <span className="plaque mb-3">{eyebrow}</span>}
        <h1 className="font-display text-3xl font-bold text-[#f6e2a8] sm:text-4xl" style={{ textShadow: "0 2px 0 rgba(0,0,0,.5)" }}>{title}</h1>
        {subtitle && <p className="mt-1.5 max-w-2xl text-sm text-[#e5cf9c] sm:text-base">{subtitle}</p>}
        {children}
      </div>
    </div>
  );
}

export function EmptyState({ icon = "📖", title, text, children }: { icon?: string; title: string; text?: string; children?: ReactNode }) {
  return (
    <div className="paper mx-auto flex max-w-lg flex-col items-center rounded-3xl px-8 py-14 text-center">
      <div className="mb-3 text-6xl">{icon}</div>
      <h3 className="font-display text-2xl font-bold">{title}</h3>
      {text && <p className="mt-2 text-ink-soft">{text}</p>}
      <div className="mt-6 flex flex-wrap justify-center gap-3">{children}</div>
    </div>
  );
}

export function CategoryTile({ cat, count, index, href }: { cat: Category; count: number; index: number; href: string }) {
  const c = COVER_COLORS[index % COVER_COLORS.length];
  return (
    <Reveal delay={(index % 4) * 0.05}>
      <a
        href={href}
        className="group relative block overflow-hidden rounded-xl py-5 pl-9 pr-4 text-[#f6e2a8] transition-all duration-300 hover:-translate-y-2 hover:-rotate-1 hover:shadow-[0_22px_30px_-8px_rgba(40,20,8,.6)] active:translate-y-0"
        style={{
          background: `linear-gradient(145deg, color-mix(in srgb, ${c} 80%, white), ${c} 50%, color-mix(in srgb, ${c} 55%, black))`,
          boxShadow: "inset 0 1px 0 rgba(255,255,255,.25), inset 0 -3px 8px rgba(0,0,0,.35), 0 8px 14px -4px rgba(40,20,8,.45)",
        }}
      >
        <span className="absolute inset-y-0 left-0 w-5" style={{ background: "linear-gradient(90deg,rgba(0,0,0,.45),rgba(255,255,255,.15) 50%,rgba(0,0,0,.25))" }} />
        <span className="absolute inset-y-3 left-6 w-px bg-[#e6c778]/60" />
        <span className="absolute inset-2 left-8 rounded-md border border-[#e6c778]/40" />
        <span className="relative mb-3 flex h-11 w-11 items-center justify-center rounded-full text-walnut transition-transform duration-300 group-hover:scale-110 group-hover:rotate-12" style={{ background: "linear-gradient(180deg,#f3dc9a,#C49A45 60%,#96701f)", boxShadow: "0 3px 6px rgba(0,0,0,.4), inset 0 1px 0 rgba(255,255,255,.7)" }}>
          <CategoryIcon name={cat.icon} size={21} />
        </span>
        <span className="font-display relative block text-[1.02rem] font-bold leading-tight">{cat.name}</span>
        <span className="relative mt-1 block text-xs text-[#f0dcae]/80">{count} {count === 1 ? "book" : "books"}</span>
      </a>
    </Reveal>
  );
}
