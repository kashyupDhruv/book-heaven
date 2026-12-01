import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Heart, Minus, Plus, ShoppingCart, X } from "lucide-react";
import { useStore } from "../store/StoreContext";
import { BookCover3D, useTilt } from "./BookCover3D";
import { Stars } from "./Stars";
import { Availability } from "./BookCard";
import { money, salePrice } from "../lib/format";
import { navigate } from "../lib/router";
import type { Book } from "../types";

function Inner({ book, onClose }: { book: Book; onClose: () => void }) {
  const { addToCart, toggleWishlist, wishlist, ratingOf } = useStore();
  const [qty, setQty] = useState(1);
  const tilt = useTilt(20);
  const { avg, count } = ratingOf(book);
  const liked = wishlist.includes(book.id);
  return (
    <motion.div
      className="paper relative grid w-full max-w-3xl overflow-hidden rounded-3xl md:grid-cols-[1fr_1.2fr]"
      initial={{ opacity: 0, y: 40, scale: 0.92, rotateX: 12 }} animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }} exit={{ opacity: 0, y: 30, scale: 0.95 }}
      transition={{ type: "spring", stiffness: 260, damping: 26 }}
      style={{ transformPerspective: 1200 }}
    >
      <button onClick={onClose} aria-label="Close quick view" className="btn-icon on-paper absolute right-3 top-3 z-10 !h-9 !w-9"><X size={18} /></button>
      <div className="relative flex items-end justify-center overflow-hidden px-6 pb-8 pt-10" style={{ background: "radial-gradient(ellipse at 50% 25%, #fff4d6, #E7D5B8 75%)" }} {...tilt.handlers}>
        <BookCover3D book={book} width={190} rotateY={tilt.rotateY} rotateX={tilt.rotateX} />
        <div className="plank absolute inset-x-0 bottom-0 h-4 rounded-none" />
      </div>
      <div className="p-6 sm:p-8">
        <span className="plaque !text-[9px]">{book.category}</span>
        <h3 className="font-display mt-3 text-2xl font-bold leading-tight">{book.title}</h3>
        <p className="text-sm text-ink-soft">by {book.author}</p>
        <div className="mt-2 flex items-center gap-2"><Stars value={avg} /><span className="text-xs font-semibold text-ink-soft">{avg.toFixed(1)} · {count.toLocaleString("en-IN")} ratings</span></div>
        <p className="mt-3 line-clamp-4 text-sm leading-relaxed text-ink-soft">{book.description}</p>
        <div className="mt-4 flex items-baseline gap-3">
          <span className="font-display text-3xl font-bold text-walnut">{money(salePrice(book))}</span>
          {book.discount > 0 && <><span className="text-ink-soft line-through">{money(book.price)}</span><span className="rounded bg-sale px-1.5 py-0.5 text-xs font-bold text-white">{book.discount}% OFF</span></>}
        </div>
        <Availability stock={book.stock} className="mt-2" />
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <div className="neu-in flex items-center">
            <button className="flex h-10 w-10 items-center justify-center active:scale-90" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease"><Minus size={16} /></button>
            <span className="w-8 text-center font-bold tabular-nums">{qty}</span>
            <button className="flex h-10 w-10 items-center justify-center active:scale-90" onClick={() => setQty((q) => Math.min(Math.max(book.stock, 1), q + 1))} aria-label="Increase"><Plus size={16} /></button>
          </div>
          <button disabled={book.stock <= 0} className="btn btn-gold flex-1" onClick={() => { if (addToCart(book.id, qty)) onClose(); }}><ShoppingCart size={18} /> Add to Cart</button>
          <button className="btn-icon on-paper" aria-label="Toggle wishlist" onClick={() => toggleWishlist(book.id)}><Heart size={19} className={liked ? "text-sale" : ""} fill={liked ? "#B94736" : "none"} /></button>
        </div>
        <button className="mt-4 text-sm font-semibold text-wood underline underline-offset-4 hover:text-walnut" onClick={() => { onClose(); navigate(`/book/${book.id}`); }}>View full details →</button>
      </div>
    </motion.div>
  );
}

export function QuickView() {
  const { quickViewId, setQuickViewId, bookById } = useStore();
  const book = quickViewId ? bookById(quickViewId) : undefined;
  const close = () => setQuickViewId(null);
  useEffect(() => {
    if (!book) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setQuickViewId(null);
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [book, setQuickViewId]);
  return (
    <AnimatePresence>
      {book && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto p-4" role="dialog" aria-modal="true" aria-label={`Quick view: ${book.title}`}>
          <motion.div className="fixed inset-0 bg-walnut/65 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close} />
          <div className="relative flex w-full justify-center"><Inner key={book.id} book={book} onClose={close} /></div>
        </div>
      )}
    </AnimatePresence>
  );
}
