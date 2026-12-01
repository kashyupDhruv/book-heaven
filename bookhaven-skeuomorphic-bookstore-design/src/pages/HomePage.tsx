import { useMemo } from "react";
import { Gift, PackageSearch, Percent, Truck } from "lucide-react";
import { Hero } from "../components/Hero";
import { CategoryTile, SectionHeader, ShelfRow } from "../components/Section";
import { Reveal } from "../components/Reveal";
import { BookCover3D, useTilt } from "../components/BookCover3D";
import { Stars } from "../components/Stars";
import { useStore } from "../store/StoreContext";
import { money, salePrice } from "../lib/format";
import { shopUrl } from "../lib/router";
import type { Book } from "../types";

function TrustBar() {
  const items = [
    { icon: Truck, t: "Free shipping", d: "On orders above ₹499" },
    { icon: PackageSearch, t: "Order tracking", d: "Follow every step of your parcel" },
    { icon: Percent, t: "Coupons & offers", d: "BOOK10 · READ20 · WELCOME50" },
    { icon: Gift, t: "Express delivery", d: "Faster shipping for ₹99 (demo)" },
  ];
  return (
    <div className="relative z-10 mx-auto -mt-6 max-w-[1320px] px-5">
      <div className="paper grid grid-cols-2 gap-4 rounded-3xl p-4 lg:grid-cols-4">
        {items.map((i) => (
          <div key={i.t} className="flex items-center gap-3">
            <span className="neu-sm flex h-11 w-11 shrink-0 items-center justify-center text-wood"><i.icon size={20} /></span>
            <span className="leading-tight"><span className="block text-sm font-bold">{i.t}</span><span className="block text-[11px] text-ink-soft sm:text-xs">{i.d}</span></span>
          </div>
        ))}
      </div>
    </div>
  );
}

function EditorFeature({ book }: { book: Book }) {
  const tilt = useTilt(22);
  const { addToCart, ratingOf } = useStore();
  const { avg, count } = ratingOf(book);
  return (
    <Reveal>
      <div className="leather relative mb-8 grid overflow-hidden rounded-3xl md:grid-cols-[320px_1fr]">
        <div className="relative flex items-end justify-center px-8 pb-10 pt-12" style={{ background: "radial-gradient(ellipse at 50% 30%, rgba(255,214,120,.35), transparent 70%)" }} {...tilt.handlers}>
          <BookCover3D book={book} width={170} rotateY={tilt.rotateY} rotateX={tilt.rotateX} />
          <div className="plank absolute inset-x-6 bottom-4 rounded-none" />
        </div>
        <div className="flex flex-col justify-center p-6 text-[#f2e2b8] sm:p-10">
          <span className="plaque w-fit">Editor's pick of the week</span>
          <h3 className="font-display mt-3 text-3xl font-bold text-[#f6e2a8]">{book.title}</h3>
          <p className="text-sm text-[#cdb98a]">by {book.author}</p>
          <div className="mt-2 flex items-center gap-2"><Stars value={avg} /><span className="text-xs text-[#cdb98a]">{avg.toFixed(1)} · {count.toLocaleString("en-IN")} ratings</span></div>
          <p className="mt-4 line-clamp-3 max-w-xl text-[#e4d3a6]">“{book.description}”</p>
          <div className="mt-5 flex flex-wrap items-center gap-4">
            <span className="font-display text-3xl font-bold text-gold">{money(salePrice(book))}</span>
            <button className="btn btn-gold" disabled={book.stock <= 0} onClick={() => addToCart(book.id, 1)}>Add to Cart</button>
            <a className="btn btn-paper btn-sm" href={`#/book/${book.id}`}>Read more</a>
          </div>
        </div>
      </div>
    </Reveal>
  );
}

export default function HomePage() {
  const { collections, categories, books, wishlist, cart, orders, applyCoupon, coupons, bookById, toast } = useStore();
  const counts = useMemo(() => {
    const m: Record<string, number> = {};
    books.forEach((b) => { m[b.category] = (m[b.category] || 0) + 1; });
    return m;
  }, [books]);

  const recommended = useMemo(() => {
    const seedIds = [...wishlist, ...cart.map((c) => c.id), ...orders.flatMap((o) => o.items.map((i) => i.id))];
    const cats = new Set(seedIds.map((id) => bookById(id)?.category).filter(Boolean));
    const taken = new Set(seedIds);
    const pool = books.filter((b) => !taken.has(b.id));
    const matches = pool.filter((b) => cats.has(b.category));
    const rest = [...pool].sort((a, b) => b.rating - a.rating);
    return { personal: cats.size > 0, list: [...matches.sort((a, b) => b.rating - a.rating), ...rest.filter((b) => !matches.includes(b))].slice(0, 10) };
  }, [books, wishlist, cart, orders, bookById]);

  const authors = useMemo(() => {
    const m = new Map<string, { name: string; count: number; pop: number; top: Book }>();
    books.forEach((b) => {
      const key = b.author;
      const cur = m.get(key);
      if (!cur) m.set(key, { name: key, count: 1, pop: b.popularity, top: b });
      else { cur.count++; cur.pop += b.popularity; if (b.popularity > cur.top.popularity) cur.top = b; }
    });
    return [...m.values()].sort((a, b) => b.pop - a.pop).slice(0, 8);
  }, [books]);

  const featured = collections.editor[0];

  return (
    <div>
      <Hero />
      <TrustBar />

      <section className="mx-auto max-w-[1320px] px-5 pt-16" aria-labelledby="cats">
        <SectionHeader eyebrow="Browse the stacks" title="Shop by Category" subtitle="Every shelf in our library, one click away." to="/categories" cta="All categories" />
        <div id="cats" className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
          {categories.map((c, i) => <CategoryTile key={c.name} cat={c} index={i} count={counts[c.name] || 0} href={"#" + shopUrl({ cat: c.name })} />)}
        </div>
      </section>

      <section className="mx-auto max-w-[1320px] px-5 pt-20">
        <SectionHeader eyebrow="Most loved" title="Bestselling Books" subtitle="The titles everyone is talking about." to="/shop?collection=bestsellers" />
        <ShelfRow books={collections.bestsellers.slice(0, 12)} />
      </section>

      {/* Special offers */}
      <section className="mx-auto max-w-[1320px] px-5 pt-20">
        <SectionHeader eyebrow="Limited-time" title="Special Offers" subtitle="Up to 40% off on hand-picked reads, plus coupons to stack on top." to="/offers" />
        <Reveal>
          <div className="mb-8 grid gap-4 md:grid-cols-3">
            {coupons.filter((c) => c.active).slice(0, 3).map((c) => (
              <div key={c.code} className="relative flex items-stretch overflow-hidden rounded-2xl" style={{ background: "linear-gradient(135deg,#fff8e4,#f3e3bd)", boxShadow: "0 10px 20px -8px rgba(59,36,23,.4), inset 0 1px 0 #fff" }}>
                <div className="wood flex w-20 shrink-0 items-center justify-center text-[#f6e2a8]"><span className="font-display -rotate-90 whitespace-nowrap text-lg font-bold tracking-widest">{c.type === "percent" ? c.value + "% OFF" : "₹" + c.value}</span></div>
                <div className="relative flex-1 border-l-2 border-dashed border-walnut/30 p-4">
                  <span className="absolute -left-2.5 -top-2.5 h-5 w-5 rounded-full bg-parchment" /><span className="absolute -bottom-2.5 -left-2.5 h-5 w-5 rounded-full bg-parchment" />
                  <p className="font-mono text-lg font-bold tracking-widest text-walnut">{c.code}</p>
                  <p className="text-xs text-ink-soft">{c.description}</p>
                  <button className="btn btn-gold btn-sm mt-3" onClick={() => {
                    const r = applyCoupon(c.code);
                    toast(r.message, r.ok ? "success" : "error");
                  }}>Apply to cart</button>
                </div>
              </div>
            ))}
          </div>
        </Reveal>
        <ShelfRow books={collections.offers.slice(0, 12)} />
      </section>

      <section className="mx-auto max-w-[1320px] px-5 pt-20">
        <SectionHeader eyebrow="Fresh on the shelf" title="New Arrivals" subtitle="Just landed, and waiting to be opened." to="/shop?collection=new" />
        <ShelfRow books={collections.newArrivals} />
      </section>

      <section className="mx-auto max-w-[1320px] px-5 pt-20">
        <SectionHeader eyebrow="Hot right now" title="Trending This Week" subtitle="What readers are adding to their carts." to="/shop?collection=trending" />
        <ShelfRow books={collections.trending.slice(0, 12)} />
      </section>

      <section className="mx-auto max-w-[1320px] px-5 pt-20">
        <SectionHeader eyebrow="Hand-picked" title="Editor's Picks" subtitle="Our booksellers' personal favourites." to="/shop?collection=editor" />
        {featured && <EditorFeature book={featured} />}
        <ShelfRow books={collections.editor.slice(1, 13)} />
      </section>

      <section className="mx-auto max-w-[1320px] px-5 pt-20">
        <SectionHeader eyebrow={recommended.personal ? "Based on your wishlist & cart" : "Top rated"} title="Recommended For You" subtitle={recommended.personal ? "Because of the books you've shown interest in." : "Highly rated books to start with. Add favourites to tailor this shelf."} to="/shop" cta="Browse all" />
        <ShelfRow books={recommended.list} />
      </section>

      <section className="mx-auto max-w-[1320px] px-5 pt-20">
        <SectionHeader eyebrow="Voices we love" title="Popular Authors" subtitle="Discover more by the writers readers return to." />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {authors.map((a, i) => (
            <Reveal key={a.name} delay={(i % 4) * 0.06}>
              <a href={"#" + shopUrl({ q: a.name })} className="paper group flex flex-col items-center rounded-3xl p-5 text-center transition-transform duration-300 hover:-translate-y-2">
                <span className="font-display relative flex h-20 w-20 items-center justify-center rounded-full text-2xl font-bold text-walnut transition-transform group-hover:rotate-6" style={{ background: "radial-gradient(circle at 30% 25%, #f7e3a6, #C49A45 60%, #8c6a22)", boxShadow: "0 6px 12px rgba(59,36,23,.4), inset 0 2px 0 rgba(255,255,255,.7), inset 0 -3px 6px rgba(90,60,10,.4)" }}>
                  {a.name.split(/[ .&,]+/).filter(Boolean).slice(0, 2).map((p) => p[0]).join("").toUpperCase()}
                </span>
                <span className="font-display mt-3 line-clamp-2 min-h-[2.6em] text-base font-bold leading-tight">{a.name}</span>
                <span className="mt-1 text-xs text-ink-soft">{a.count} {a.count === 1 ? "book" : "books"} · top: <i>{a.top.title.length > 22 ? a.top.title.slice(0, 20) + "…" : a.top.title}</i></span>
              </a>
            </Reveal>
          ))}
        </div>
      </section>
    </div>
  );
}
