import { useMemo, useRef, useState } from "react";
import type { PointerEvent } from "react";
import { animate, motion, useMotionValue } from "framer-motion";
import { ChevronRight, Heart, Minus, Plus, RotateCw, ShoppingCart, Zap, Check, ZoomIn, Truck, ShieldCheck } from "lucide-react";
import { BookCover3D, FlatCover } from "../components/BookCover3D";
import { Stars, StarInput } from "../components/Stars";
import { Availability } from "../components/BookCard";
import { EmptyState, SectionHeader, ShelfRow } from "../components/Section";
import { Reveal } from "../components/Reveal";
import { useStore } from "../store/StoreContext";
import { fmtDate, fmtMonth, money, salePrice } from "../lib/format";
import { navigate, shopUrl } from "../lib/router";
import type { Book } from "../types";

type View = "front" | "back" | "spine" | "pages" | "flat";
const ANGLES: Record<Exclude<View, "flat">, number> = { front: 18, back: 198, spine: 82, pages: -82 };

function Gallery({ book }: { book: Book }) {
  const rotY = useMotionValue(ANGLES.front);
  const rotX = useMotionValue(0);
  const [view, setView] = useState<View>("front");
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);

  const goto = (v: View) => {
    setView(v);
    if (v === "flat") return;
    const cur = rotY.get();
    const diff = ((ANGLES[v] - cur + 540) % 360) - 180;
    animate(rotY, cur + diff, { type: "spring", stiffness: 70, damping: 14 });
    animate(rotX, 0, { type: "spring", stiffness: 80, damping: 14 });
  };
  const flip = () => {
    setView("front");
    animate(rotY, rotY.get() + 360, { duration: 1.5, ease: [0.5, 0, 0.2, 1] });
  };
  const onDown = (e: PointerEvent<HTMLDivElement>) => { drag.current = { x: e.clientX, y: e.clientY }; e.currentTarget.setPointerCapture(e.pointerId); };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    rotY.set(rotY.get() + (e.clientX - drag.current.x) * 0.6);
    rotX.set(Math.max(-35, Math.min(35, rotX.get() - (e.clientY - drag.current.y) * 0.3)));
    drag.current = { x: e.clientX, y: e.clientY };
  };
  const onUp = () => { drag.current = null; };

  const thumbs: { v: View; label: string }[] = [
    { v: "front", label: "Front" }, { v: "back", label: "Back" }, { v: "spine", label: "Spine" }, { v: "pages", label: "Pages" }, { v: "flat", label: "Zoom" },
  ];

  return (
    <div>
      <div className="relative overflow-hidden rounded-3xl" style={{ background: "radial-gradient(ellipse at 50% 25%, #fff6dc 0%, #EBDBBE 65%, #dcc79f 100%)", boxShadow: "inset 6px 6px 16px rgba(150,118,76,.35), inset -6px -6px 16px rgba(255,252,240,.8)" }}>
        {view !== "flat" ? (
          <div className="flex h-[440px] cursor-grab touch-pan-y items-center justify-center pb-10 pt-8 active:cursor-grabbing sm:h-[500px]" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
            <BookCover3D book={book} width={250} rotateY={rotY} rotateX={rotX} />
          </div>
        ) : (
          <div className="flex h-[440px] items-center justify-center p-6 sm:h-[500px]">
            <div
              className="group relative cursor-zoom-in overflow-hidden rounded-md shadow-2xl"
              style={{ width: 280, height: 420 }}
              onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 }); }}
              onPointerLeave={() => setZoom(null)}
            >
              <div className="h-full w-full transition-transform duration-200" style={{ transform: zoom ? "scale(2.2)" : "scale(1)", transformOrigin: zoom ? `${zoom.x}% ${zoom.y}%` : "center" }}>
                <FlatCover book={book} width={280} className="!shadow-none !rounded-none" />
              </div>
            </div>
          </div>
        )}
        <div className="plank absolute inset-x-0 bottom-0 h-5 rounded-none" />
        <div className="absolute left-4 top-4 flex items-center gap-1.5 rounded-full bg-walnut/80 px-3 py-1 text-[11px] text-[#f6e2a8]">
          {view === "flat" ? <><ZoomIn size={12} /> Hover to zoom</> : <><RotateCw size={12} /> Drag to rotate</>}
        </div>
        <button onClick={flip} className="btn btn-gold btn-sm absolute right-4 top-4 !mb-0"><RotateCw size={14} /> Flip 360°</button>
      </div>
      <div className="mt-4 grid grid-cols-5 gap-2.5">
        {thumbs.map((t) => (
          <button key={t.v} onClick={() => goto(t.v)} aria-pressed={view === t.v} className={"flex flex-col items-center gap-1 rounded-2xl p-2 text-[11px] font-semibold transition " + (view === t.v ? "neu-in text-walnut" : "neu-sm hover:-translate-y-0.5")}>
            <span className="relative flex h-14 items-center justify-center overflow-visible" style={{ perspective: 300 }}>
              {t.v === "flat" ? <FlatCover book={book} width={36} /> : <BookCover3D book={book} width={36} rotateY={ANGLES[t.v]} shadow={false} />}
            </span>
            {t.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function Reviews({ book }: { book: Book }) {
  const { reviewsFor, ratingOf, addReview, profile, toast } = useStore();
  const { avg, count } = ratingOf(book);
  const list = reviewsFor(book);
  const [rating, setRating] = useState(0);
  const [name, setName] = useState(profile.name);
  const [text, setText] = useState("");

  const dist = useMemo(() => {
    const w = [5, 4, 3, 2, 1].map((s) => Math.exp(-((s - avg) ** 2) / (2 * 0.75 ** 2)));
    const t = w.reduce((a, b) => a + b, 0);
    return w.map((x, i) => ({ star: 5 - i, pct: Math.round((x / t) * 100) }));
  }, [avg]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (rating < 1) return toast("Please select a star rating", "error");
    if (!name.trim()) return toast("Please enter your name", "error");
    if (text.trim().length < 10) return toast("Please write at least 10 characters", "error");
    addReview(book.id, name.trim(), rating, text.trim());
    setRating(0); setText("");
  };

  return (
    <section id="reviews" className="mt-16">
      <SectionHeader eyebrow="Reader voices" title="Ratings & Reviews" />
      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <div className="paper rounded-3xl p-6">
          <div className="flex items-end gap-3"><span className="font-display text-6xl font-bold text-walnut">{avg.toFixed(1)}</span><span className="pb-2 text-ink-soft">/ 5</span></div>
          <Stars value={avg} size={20} />
          <p className="mt-1 text-sm text-ink-soft">{count.toLocaleString("en-IN")} ratings</p>
          <div className="mt-4 space-y-1.5">
            {dist.map((d) => (
              <div key={d.star} className="flex items-center gap-2 text-xs"><span className="w-6">{d.star}★</span><div className="neu-in h-2.5 flex-1 overflow-hidden !rounded-full"><div className="h-full rounded-full bg-gold" style={{ width: d.pct + "%" }} /></div><span className="w-8 text-right text-ink-soft">{d.pct}%</span></div>
            ))}
          </div>
          <p className="mt-4 text-[11px] leading-snug text-ink-soft">Average combines the catalog's demo rating with reviews saved in this browser. Distribution is estimated for demo purposes.</p>
        </div>
        <form onSubmit={submit} className="paper rounded-3xl p-6">
          <h3 className="font-display text-xl font-bold">Write a review</h3>
          <div className="mt-3"><StarInput value={rating} onChange={setRating} /></div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div><label className="label" htmlFor="rv-name">Your name</label><input id="rv-name" className="input" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} /></div>
          </div>
          <div className="mt-4"><label className="label" htmlFor="rv-text">Your review</label><textarea id="rv-text" rows={3} className="input resize-none" maxLength={600} placeholder="What did you think of this book?" value={text} onChange={(e) => setText(e.target.value)} /></div>
          <button className="btn btn-gold mt-4" type="submit">Submit review</button>
        </form>
      </div>
      <ul className="mt-6 grid gap-4 md:grid-cols-2">
        {list.map((r) => (
          <li key={r.id} className="paper rounded-2xl p-5">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-3">
                <span className="font-display flex h-10 w-10 items-center justify-center rounded-full bg-wood text-[#f6e2a8]">{r.name[0]?.toUpperCase()}</span>
                <div><p className="text-sm font-bold">{r.name}</p><Stars value={r.rating} size={13} /></div>
              </div>
              <span className={"rounded-full px-2 py-0.5 text-[10px] font-bold " + (r.demo ? "bg-parchment-2 text-ink-soft" : "bg-success/15 text-success")}>{r.demo ? "DEMO-GENERATED" : "SAVED IN YOUR BROWSER"}</span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-ink-soft">{r.text}</p>
            <p className="mt-2 text-[11px] text-ink-soft/80">{fmtDate(r.date)}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function BookPage({ id }: { id: string }) {
  const { bookById, books, addToCart, toggleWishlist, wishlist, ratingOf } = useStore();
  const book = bookById(id);
  const [qty, setQty] = useState(1);
  const [format, setFormat] = useState<string>("");
  const [fbt, setFbt] = useState<Record<string, boolean>>({});

  const related = useMemo(() => {
    if (!book) return [];
    return books.filter((b) => b.id !== book.id && b.category === book.category).sort((a, b) => b.popularity - a.popularity);
  }, [books, book]);
  const together = useMemo(() => {
    if (!book) return [];
    const pool = [...related.filter((b) => b.stock > 0), ...books.filter((b) => b.id !== book.id && b.category !== book.category && b.stock > 0 && b.bestseller)];
    return pool.slice(0, 2);
  }, [related, books, book]);

  if (!book) {
    return <div className="px-5 py-20"><EmptyState icon="🕮" title="Book not found" text="This book may have been removed from the demo catalog."><a href="#/shop" className="btn btn-gold">Back to shop</a></EmptyState></div>;
  }

  const fmt = format || book.formats[0];
  const { avg, count } = ratingOf(book);
  const liked = wishlist.includes(book.id);
  const sp = salePrice(book);
  const maxQty = Math.max(1, Math.min(book.stock, 10));
  const selectedTogether = together.filter((b) => fbt[b.id] !== false);
  const togetherTotal = sp + selectedTogether.reduce((s, b) => s + salePrice(b), 0);

  const details: [string, string][] = [
    ["Publisher", book.publisher], ["Language", book.language], ["Pages", String(book.pages)], ["ISBN", book.isbn],
    ["Publication date", fmtMonth(book.pubDate)], ["Category", book.category], ["Formats", book.formats.join(", ")],
  ];

  return (
    <div className="mx-auto max-w-[1320px] px-5 py-8">
      <nav className="mb-6 flex flex-wrap items-center gap-1 text-sm text-ink-soft" aria-label="Breadcrumb">
        <a href="#/" className="hover:text-walnut">Home</a><ChevronRight size={14} />
        <a href={"#" + shopUrl({ cat: book.category })} className="hover:text-walnut">{book.category}</a><ChevronRight size={14} />
        <span className="truncate font-semibold text-ink">{book.title}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-[1fr_1.05fr]">
        <Gallery key={book.id + book.cover} book={book} />

        <div>
          <a href={"#" + shopUrl({ cat: book.category })} className="plaque">{book.category}</a>
          <h1 className="font-display emboss-text mt-3 text-3xl font-bold leading-tight text-walnut sm:text-4xl">{book.title}</h1>
          <p className="mt-1 text-lg text-ink-soft">by <a className="font-semibold text-wood underline-offset-4 hover:underline" href={"#" + shopUrl({ q: book.author })}>{book.author}</a></p>
          <a href="#reviews" onClick={(e) => { e.preventDefault(); document.getElementById("reviews")?.scrollIntoView({ behavior: "smooth" }); }} className="mt-3 flex w-fit items-center gap-2">
            <Stars value={avg} size={18} /><span className="text-sm font-semibold">{avg.toFixed(1)}</span><span className="text-sm text-ink-soft underline">{count.toLocaleString("en-IN")} ratings</span>
          </a>

          <div className="paper mt-5 rounded-3xl p-5">
            <div className="flex flex-wrap items-baseline gap-3">
              <span className="font-display text-4xl font-bold text-walnut">{money(sp)}</span>
              {book.discount > 0 && <>
                <span className="text-lg text-ink-soft line-through">{money(book.price)}</span>
                <span className="rounded-md bg-sale px-2 py-0.5 text-sm font-bold text-white shadow">{book.discount}% OFF</span>
              </>}
            </div>
            {book.discount > 0 && <p className="mt-1 text-sm font-semibold text-success">You save {money(book.price - sp)} · Inclusive of all taxes</p>}
            <Availability stock={book.stock} className="mt-2 !text-sm" />

            <div className="mt-5">
              <p className="label">Format</p>
              <div className="flex flex-wrap gap-2">
                {book.formats.map((f) => <button key={f} onClick={() => setFormat(f)} className={"chip !px-4 !py-1.5 !text-sm " + (fmt === f ? "on" : "")}>{fmt === f && <Check size={13} />}{f}</button>)}
              </div>
              {fmt.includes("eBook") && <p className="mt-1.5 text-xs text-ink-soft">eBook is a demo format. Nothing is actually downloaded.</p>}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <div className="neu-in flex items-center">
                <button className="flex h-11 w-11 items-center justify-center active:scale-90" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity"><Minus size={16} /></button>
                <span className="w-9 text-center text-lg font-bold tabular-nums" aria-live="polite">{qty}</span>
                <button className="flex h-11 w-11 items-center justify-center active:scale-90" onClick={() => setQty((q) => Math.min(maxQty, q + 1))} aria-label="Increase quantity"><Plus size={16} /></button>
              </div>
              <button disabled={book.stock <= 0} className="btn btn-gold flex-1 !py-3.5 sm:flex-none" onClick={() => addToCart(book.id, qty, fmt)}><ShoppingCart size={18} /> Add to Cart</button>
              <button disabled={book.stock <= 0} className="btn btn-walnut flex-1 !py-3.5 sm:flex-none" onClick={() => { if (addToCart(book.id, qty, fmt)) navigate("/checkout"); }}><Zap size={18} /> Buy Now</button>
              <button className="btn-icon on-paper !h-12 !w-12" aria-pressed={liked} aria-label={liked ? "Remove from wishlist" : "Add to wishlist"} onClick={() => toggleWishlist(book.id)}>
                <Heart key={String(liked)} size={21} className={liked ? "heartpop text-sale" : ""} fill={liked ? "#B94736" : "none"} />
              </button>
            </div>
            <div className="mt-5 grid gap-2 text-xs text-ink-soft sm:grid-cols-2">
              <span className="flex items-center gap-2"><Truck size={15} className="text-wood" /> Free standard shipping above ₹499</span>
              <span className="flex items-center gap-2"><ShieldCheck size={15} className="text-wood" /> Demo checkout, no real payments</span>
            </div>
          </div>

          <div className="mt-6">
            <h2 className="font-display text-xl font-bold">About this book</h2>
            <p className="mt-2 leading-relaxed text-ink-soft">{book.description}</p>
          </div>

          <div className="paper mt-6 overflow-hidden rounded-3xl">
            <h2 className="font-display border-b border-walnut/10 px-5 py-3 text-xl font-bold">Book details</h2>
            <dl>
              {details.map(([k, v], i) => (
                <div key={k} className={"grid grid-cols-[130px_1fr] gap-3 px-5 py-2.5 text-sm " + (i % 2 ? "bg-parchment/50" : "")}><dt className="font-semibold text-ink-soft">{k}</dt><dd className="break-words font-medium">{v}</dd></div>
              ))}
            </dl>
          </div>
        </div>
      </div>

      {together.length > 0 && (
        <Reveal>
          <section className="mt-16">
            <SectionHeader eyebrow="Bundle & save time" title="Frequently Bought Together" />
            <div className="paper flex flex-wrap items-center gap-5 rounded-3xl p-6">
              {[book, ...together].map((b, i) => (
                <div key={b.id} className="flex items-center gap-5">
                  {i > 0 && <Plus className="text-wood" />}
                  <label className={"flex cursor-pointer flex-col items-center gap-2 transition " + (i > 0 && fbt[b.id] === false ? "opacity-40" : "")}>
                    <FlatCover book={b} width={86} />
                    <span className="max-w-[120px] text-center text-xs font-semibold leading-tight">{b.title}</span>
                    <span className="text-sm font-bold text-walnut">{money(salePrice(b))}</span>
                    {i === 0 ? <span className="text-[11px] text-ink-soft">This item</span> : (
                      <input type="checkbox" className="h-4 w-4 accent-[#6B4226]" checked={fbt[b.id] !== false} onChange={(e) => setFbt((f) => ({ ...f, [b.id]: e.target.checked }))} aria-label={`Include ${b.title}`} />
                    )}
                  </label>
                </div>
              ))}
              <div className="ml-auto text-right">
                <p className="text-sm text-ink-soft">Total for {1 + selectedTogether.length} books</p>
                <p className="font-display text-3xl font-bold text-walnut">{money(togetherTotal)}</p>
                <button className="btn btn-gold mt-2" onClick={() => { addToCart(book.id, 1, fmt); selectedTogether.forEach((b) => addToCart(b.id, 1)); }}><ShoppingCart size={17} /> Add all to cart</button>
              </div>
            </div>
          </section>
        </Reveal>
      )}

      <Reviews key={book.id} book={book} />

      {related.length > 0 && (
        <section className="mt-16">
          <SectionHeader eyebrow={`More in ${book.category}`} title="Related Books" to={shopUrl({ cat: book.category })} />
          <ShelfRow books={related.slice(0, 10)} />
        </section>
      )}
      <motion.div className="h-1" />
    </div>
  );
}
