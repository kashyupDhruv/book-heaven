import { useMemo } from "react";
import { Heart, ShoppingCart, Trash2 } from "lucide-react";
import { CategoryTile, EmptyState, PageBanner, SectionHeader, ShelfRow } from "../components/Section";
import { FlatCover } from "../components/BookCover3D";
import { Reveal } from "../components/Reveal";
import { Stars } from "../components/Stars";
import { Availability } from "../components/BookCard";
import { useStore } from "../store/StoreContext";
import { money, salePrice } from "../lib/format";
import { shopUrl } from "../lib/router";
import { AnimatePresence, motion } from "framer-motion";
import { LogoMark } from "../components/Logo";

export function CategoriesPage() {
  const { categories, books } = useStore();
  const counts = useMemo(() => {
    const m: Record<string, number> = {};
    books.forEach((b) => { m[b.category] = (m[b.category] || 0) + 1; });
    return m;
  }, [books]);
  return (
    <div>
      <PageBanner eyebrow="Browse the stacks" title="All Categories" subtitle="Pick a shelf and start exploring. Every category opens a curated list of matching books." />
      <div className="mx-auto max-w-[1320px] px-5 py-10">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {categories.map((c, i) => <CategoryTile key={c.name} cat={c} index={i} count={counts[c.name] || 0} href={"#" + shopUrl({ cat: c.name })} />)}
        </div>
        <div className="mt-12 paper rounded-3xl p-6">
          <h2 className="font-display mb-4 text-2xl font-bold">Category descriptions</h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {categories.map((c) => (
              <li key={c.name}><a href={"#" + shopUrl({ cat: c.name })} className="neu-sm block px-4 py-3 transition hover:-translate-y-0.5"><b className="font-display">{c.name}</b><span className="block text-sm text-ink-soft">{c.blurb}</span></a></li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export function WishlistPage() {
  const { wishlist, books, toggleWishlist, moveToCart, addToCart, ratingOf } = useStore();
  const items = wishlist.map((id) => books.find((b) => b.id === id)).filter((b): b is NonNullable<typeof b> => !!b);
  const moveAll = () => items.filter((b) => b.stock > 0).forEach((b) => moveToCart(b.id));
  return (
    <div>
      <PageBanner eyebrow="Saved for later" title="My Wishlist" subtitle={`${items.length} ${items.length === 1 ? "book" : "books"} saved on this device.`} />
      <div className="mx-auto max-w-[1100px] px-5 py-10">
        {items.length === 0 ? (
          <EmptyState icon="💛" title="Your wishlist is empty" text="Tap the heart on any book to save it here for later.">
            <a href="#/shop" className="btn btn-gold">Discover books</a>
          </EmptyState>
        ) : (
          <>
            <div className="mb-5 flex justify-end">
              <button className="btn btn-walnut btn-sm" onClick={moveAll}><ShoppingCart size={15} /> Move all available to cart</button>
            </div>
            <ul className="space-y-4">
              <AnimatePresence initial={false}>
                {items.map((b) => {
                  const { avg, count } = ratingOf(b);
                  return (
                    <motion.li key={b.id} layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -80 }} className="paper flex flex-wrap items-center gap-4 rounded-3xl p-4 sm:flex-nowrap">
                      <a href={`#/book/${b.id}`}><FlatCover book={b} width={80} /></a>
                      <div className="min-w-0 flex-1">
                        <a href={`#/book/${b.id}`} className="font-display text-lg font-bold leading-tight hover:text-wood">{b.title}</a>
                        <p className="text-sm text-ink-soft">by {b.author}</p>
                        <div className="mt-1 flex items-center gap-2"><Stars value={avg} size={13} /><span className="text-xs text-ink-soft">{avg.toFixed(1)} ({count.toLocaleString("en-IN")})</span></div>
                        <div className="mt-1 flex items-baseline gap-2"><b className="text-lg text-walnut">{money(salePrice(b))}</b>{b.discount > 0 && <><s className="text-xs text-ink-soft">{money(b.price)}</s><span className="text-xs font-bold text-success">{b.discount}% off</span></>}</div>
                        <Availability stock={b.stock} />
                      </div>
                      <div className="flex w-full gap-2 sm:w-auto sm:flex-col">
                        <button className="btn btn-gold btn-sm flex-1" disabled={b.stock <= 0} onClick={() => moveToCart(b.id)}><ShoppingCart size={15} /> Move to cart</button>
                        <button className="btn btn-paper btn-sm flex-1" onClick={() => addToCart(b.id, 1)} disabled={b.stock <= 0}>Add (keep saved)</button>
                        <button className="btn btn-paper btn-sm !text-sale" onClick={() => toggleWishlist(b.id)} aria-label={`Remove ${b.title} from wishlist`}><Trash2 size={15} /> Remove</button>
                      </div>
                    </motion.li>
                  );
                })}
              </AnimatePresence>
            </ul>
          </>
        )}
      </div>
    </div>
  );
}

export function OffersPage() {
  const { coupons, collections, applyCoupon, toast, appliedCode } = useStore();
  return (
    <div>
      <PageBanner eyebrow="Limited-time" title="Special Offers" subtitle="Big discounts on beautiful books, plus coupon codes you can apply at checkout." />
      <div className="mx-auto max-w-[1320px] px-5 py-10">
        <SectionHeader title="Coupon codes" subtitle="Apply a coupon to your cart. Only one coupon can be active at a time." />
        <div className="grid gap-5 md:grid-cols-3">
          {coupons.map((c) => (
            <Reveal key={c.code}>
              <div className={"paper relative rounded-3xl p-6 " + (c.active ? "" : "opacity-60")}>
                <Heart className="absolute right-5 top-5 text-gold/40" size={34} />
                <p className="font-display text-4xl font-bold text-walnut">{c.type === "percent" ? c.value + "%" : "₹" + c.value}<span className="ml-1 text-base font-semibold text-ink-soft">OFF</span></p>
                <p className="mt-1 text-sm text-ink-soft">{c.description}</p>
                <p className="mt-1 text-xs text-ink-soft">Min. order ₹{c.minOrder}{c.oncePerCustomer ? " · first order only" : ""}</p>
                <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border-2 border-dashed border-gold bg-gold/10 px-3 py-2">
                  <span className="font-mono text-lg font-bold tracking-widest">{c.code}</span>
                  <button className="btn btn-gold btn-sm" disabled={!c.active || appliedCode === c.code} onClick={() => { const r = applyCoupon(c.code); toast(r.message, r.ok ? "success" : "error"); }}>{appliedCode === c.code ? "Applied" : c.active ? "Apply" : "Inactive"}</button>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
        <div className="mt-16" />
        <SectionHeader eyebrow="Up to 40% off" title="Books on offer" subtitle="Every title below is discounted 30% or more." to="/shop?collection=offers" />
        <ShelfRow books={collections.offers.slice(0, 14)} />
      </div>
    </div>
  );
}

export function AboutPage() {
  const { books, categories } = useStore();
  const values = [
    ["📖", "Curated, not crowded", "Every shelf is arranged by readers who love books, so you spend less time scrolling and more time reading."],
    ["🪵", "Built like a bookshop", "Wooden shelves, paper receipts and hardcover details bring the feel of a real bookstore to the screen."],
    ["🧭", "Honest by design", "BOOKHAVEN is a frontend-only demo. Nothing you do here is a real order, payment or account."],
  ];
  return (
    <div>
      <PageBanner eyebrow="Our story" title="About BOOKHAVEN" subtitle="Your World of Stories." />
      <div className="mx-auto max-w-5xl px-5 py-12">
        <Reveal>
          <div className="paper grid items-center gap-8 rounded-3xl p-8 md:grid-cols-[auto_1fr]">
            <div className="mx-auto"><LogoMark size={120} /></div>
            <div>
              <h2 className="font-display text-3xl font-bold">A bookshop that never closes</h2>
              <p className="mt-3 leading-relaxed text-ink-soft">BOOKHAVEN was imagined as the warm corner shop every reader remembers: creaking wooden shelves, the smell of paper, a stack of staff picks by the counter. We wanted the convenience of modern online shopping without losing that feeling.</p>
              <p className="mt-3 leading-relaxed text-ink-soft">This project is a complete e-commerce demo with <b>{books.length} books</b> across <b>{categories.length} categories</b>, a working cart, wishlist, checkout, order tracking, reviews and a demo admin dashboard. Everything is stored locally in your browser.</p>
            </div>
          </div>
        </Reveal>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {values.map(([i, t, d], k) => (
            <Reveal key={t} delay={k * 0.08}>
              <div className="neu h-full p-6"><div className="text-4xl">{i}</div><h3 className="font-display mt-3 text-xl font-bold">{t}</h3><p className="mt-1 text-sm leading-relaxed text-ink-soft">{d}</p></div>
            </Reveal>
          ))}
        </div>
        <Reveal>
          <div className="leather mt-10 rounded-3xl p-8 text-center text-[#f2e2b8]">
            <h3 className="font-display text-2xl font-bold text-[#f6e2a8]">Ready to find your next story?</h3>
            <p className="mx-auto mt-2 max-w-lg text-sm text-[#cdb98a]">Browse the library, add a few books to your cart and walk through the full demo checkout.</p>
            <a href="#/shop" className="btn btn-gold mt-5">Start browsing</a>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
