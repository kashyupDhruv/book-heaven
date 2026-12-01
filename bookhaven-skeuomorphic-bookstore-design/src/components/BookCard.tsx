import { motion } from "framer-motion";
import { Eye, Heart, ShoppingCart } from "lucide-react";
import type { Book } from "../types";
import { useStore } from "../store/StoreContext";
import { BookCover3D, useTilt } from "./BookCover3D";
import { Stars } from "./Stars";
import { money, salePrice } from "../lib/format";
import { useIsSmall } from "../lib/hooks";

export function Availability({ stock, className = "" }: { stock: number; className?: string }) {
  const [txt, cls] = stock <= 0 ? ["Out of Stock", "bg-sale"] : stock <= 5 ? [`Only ${stock} left`, "bg-[#c98a1a]"] : ["In Stock", "bg-success"];
  return (
    <span className={"inline-flex items-center gap-1.5 text-xs font-semibold " + className} style={{ color: stock <= 0 ? "#B94736" : stock <= 5 ? "#9a6a10" : "#47845C" }}>
      <span className={"h-2 w-2 rounded-full " + cls} /> {txt}
    </span>
  );
}

export function BookCard({ book, index = 0 }: { book: Book; index?: number }) {
  const { addToCart, toggleWishlist, wishlist, setQuickViewId, ratingOf, collections } = useStore();
  const tilt = useTilt(24);
  const small = useIsSmall();
  const liked = wishlist.includes(book.id);
  const { avg, count } = ratingOf(book);
  const out = book.stock <= 0;
  const isNew = collections.newIds.has(book.id);

  return (
    <motion.article
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-30px" }}
      transition={{ duration: 0.5, delay: Math.min(index % 6, 5) * 0.05 }}
      className="group paper relative flex h-full flex-col rounded-[22px] p-2.5 sm:p-3 transition-shadow duration-300 hover:shadow-[0_2px_3px_rgba(59,36,23,.15),0_28px_40px_-10px_rgba(59,36,23,.45)]"
    >
      {/* display window */}
      <div
        className="neu-in relative flex items-end justify-center overflow-hidden rounded-2xl px-2 pb-4 pt-6"
        style={{ background: "radial-gradient(ellipse at 50% 20%, #fff7e0 0%, #EBDEC4 70%)" }}
        {...tilt.handlers}
      >
        <a href={`#/book/${book.id}`} aria-label={`View ${book.title}`} className="relative z-[1] block pb-1">
          <BookCover3D book={book} width={small ? 104 : 128} rotateY={tilt.rotateY} rotateX={tilt.rotateX} />
        </a>
        <div className="plank absolute inset-x-0 bottom-0 h-[14px] rounded-none" />

        <div className="absolute left-2 top-2 z-[2] flex flex-col items-start gap-1">
          {book.discount > 0 && (
            <span className="rounded-md px-2 py-0.5 text-[11px] font-bold text-white shadow" style={{ background: "linear-gradient(180deg,#d4624f,#B94736)", boxShadow: "0 2px 4px rgba(120,40,30,.4), inset 0 1px 0 rgba(255,255,255,.3)" }}>
              -{book.discount}%
            </span>
          )}
          {isNew && <span className="plaque !px-2 !py-0.5 !text-[9px] !tracking-widest">New</span>}
          {book.bestseller && !isNew && <span className="plaque !px-2 !py-0.5 !text-[9px] !tracking-widest">Bestseller</span>}
        </div>

        <div className="absolute right-2 top-2 z-[2] flex flex-col gap-2">
          <button
            onClick={() => toggleWishlist(book.id)}
            aria-label={liked ? "Remove from wishlist" : "Add to wishlist"}
            aria-pressed={liked}
            className="btn-icon on-paper !h-9 !w-9"
          >
            <Heart key={String(liked)} size={17} className={liked ? "heartpop text-sale" : ""} fill={liked ? "#B94736" : "none"} />
          </button>
          <button onClick={() => setQuickViewId(book.id)} aria-label={`Quick view ${book.title}`} className="btn-icon on-paper !h-9 !w-9 sm:opacity-0 sm:translate-x-2 sm:group-hover:opacity-100 sm:group-hover:translate-x-0 sm:focus-visible:opacity-100 transition-all">
            <Eye size={17} />
          </button>
        </div>
      </div>

      <div className="flex flex-1 flex-col px-1 pt-3">
        <a href={`#/book/${book.id}`} className="font-display text-[0.95rem] font-semibold leading-snug text-ink hover:text-wood line-clamp-2 min-h-[2.6em]">
          {book.title}
        </a>
        <p className="mt-0.5 truncate text-xs text-ink-soft">by {book.author}</p>
        <div className="mt-1.5 flex items-center gap-1.5">
          <Stars value={avg} size={13} />
          <span className="text-[11px] font-semibold text-ink-soft">{avg.toFixed(1)} <span className="font-normal">({count.toLocaleString("en-IN")})</span></span>
        </div>
        <div className="mt-2 flex flex-wrap items-baseline gap-x-2">
          <span className="text-lg font-bold text-walnut">{money(salePrice(book))}</span>
          {book.discount > 0 && (
            <>
              <span className="text-xs text-ink-soft line-through">{money(book.price)}</span>
              <span className="text-xs font-bold text-success">{book.discount}% off</span>
            </>
          )}
        </div>
        <Availability stock={book.stock} className="mt-1" />
        <div className="mt-auto pt-3">
          <button disabled={out} onClick={() => addToCart(book.id, 1)} className="btn btn-gold btn-sm w-full">
            <ShoppingCart size={16} /> {out ? "Out of Stock" : "Add to Cart"}
          </button>
        </div>
      </div>
    </motion.article>
  );
}
