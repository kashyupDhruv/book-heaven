import { useState } from "react";
import type { PointerEvent } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import type { MotionValue } from "framer-motion";
import type { Book } from "../types";

export type CoverBook = Pick<Book, "title" | "author" | "cover" | "color" | "pages" | "category"> &
  Partial<Pick<Book, "description" | "isbn" | "price" | "discount">>;

function GenCover({ book }: { book: CoverBook }) {
  const c = book.color || "#5b3a29";
  const len = book.title.length;
  const fs = len <= 14 ? 1.9 : len <= 24 ? 1.55 : len <= 36 ? 1.25 : 1.05;
  return (
    <div className="gen-cover" style={{ background: `linear-gradient(155deg, color-mix(in srgb, ${c} 78%, white) 0%, ${c} 45%, color-mix(in srgb, ${c} 55%, black) 100%)` }}>
      <div style={{ position: "relative", fontSize: "0.55em", letterSpacing: "0.24em", textTransform: "uppercase", opacity: 0.85 }}>
        {book.category.length > 24 ? book.category.slice(0, 22) + "…" : book.category}
      </div>
      <div style={{ position: "relative" }}>
        <div className="font-display" style={{ fontSize: fs + "em", lineHeight: 1.12, fontWeight: 700, textShadow: "0 2px 3px rgba(0,0,0,.4)", textWrap: "balance" } as React.CSSProperties}>
          {book.title}
        </div>
        <div className="orn" style={{ margin: "0.7em 0 0", fontSize: "0.6em", justifyContent: "center" }}>
          <span style={{ color: "#e6c778" }}>✦</span>
        </div>
      </div>
      <div className="font-display" style={{ position: "relative", fontSize: "0.78em", fontStyle: "italic", opacity: 0.95, lineHeight: 1.2 }}>
        {book.author}
      </div>
    </div>
  );
}

/** Flat cover art: generated typographic cover always underneath, real cover image fades in when it loads. */
export function CoverArt({ book, size }: { book: CoverBook; size: number }) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const showImg = !!book.cover && !failed;
  return (
    <div style={{ position: "absolute", inset: 0, fontSize: size / 12 }} key={book.cover}>
      <GenCover book={book} />
      {showImg && (
        <img
          src={book.cover}
          alt={`Cover of ${book.title}`}
          loading="lazy"
          referrerPolicy="no-referrer"
          draggable={false}
          onLoad={(e) => {
            if (e.currentTarget.naturalWidth > 40) setLoaded(true);
            else setFailed(true);
          }}
          onError={() => setFailed(true)}
          className="cover-img absolute inset-0 w-full h-full object-cover transition-[transform,opacity] duration-700 group-hover:scale-110"
          style={{ opacity: loaded ? 1 : 0 }}
        />
      )}
    </div>
  );
}

export function FlatCover({ book, width, className = "" }: { book: CoverBook; width: number; className?: string }) {
  return (
    <div className={"relative overflow-hidden rounded-[3px_6px_6px_3px] " + className} style={{ width, height: width * 1.5, boxShadow: "0 8px 16px rgba(40,22,10,.35), 0 1px 3px rgba(0,0,0,.4)" }}>
      <CoverArt book={book} size={width} />
      <div className="book-hinge" />
      <div className="book-gloss" />
    </div>
  );
}

/** Hook providing spring-based 3D tilt, driven by pointer position over any element. */
export function useTilt(baseY = 24, baseX = 0) {
  const ry = useMotionValue(baseY);
  const rx = useMotionValue(baseX);
  const sry = useSpring(ry, { stiffness: 140, damping: 15, mass: 0.6 });
  const srx = useSpring(rx, { stiffness: 140, damping: 15, mass: 0.6 });
  return {
    rotateY: sry,
    rotateX: srx,
    handlers: {
      onPointerMove: (e: PointerEvent<HTMLElement>) => {
        const r = e.currentTarget.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        ry.set(baseY - 12 - px * 46);
        rx.set(baseX - py * 26);
      },
      onPointerLeave: () => { ry.set(baseY); rx.set(baseX); },
    },
  };
}

interface Props {
  book: CoverBook;
  width?: number;
  rotateY?: number | MotionValue<number>;
  rotateX?: number | MotionValue<number>;
  shadow?: boolean;
  className?: string;
}

export function BookCover3D({ book, width = 160, rotateY = -22, rotateX = 0, shadow = true, className = "" }: Props) {
  const w = width;
  const h = Math.round(width * 1.5);
  const t = Math.round(width * (0.09 + (Math.min(book.pages || 250, 900) / 900) * 0.12));
  const isMV = typeof rotateY === "object" || typeof rotateX === "object";
  const c = book.color || "#5b3a29";
  const mvStyle = isMV ? { rotateY, rotateX } : {};
  const animProps = isMV
    ? {}
    : { initial: false as const, animate: { rotateY: rotateY as number, rotateX: rotateX as number }, transition: { type: "spring" as const, stiffness: 90, damping: 16 } };
  const fs = w / 12;

  return (
    <div className={"book-scene " + className} style={{ width: w, height: h }}>
      {shadow && <div className="book-shadow" />}
      <motion.div className="book3d" style={{ width: w, height: h, ...mvStyle }} {...animProps}>
        {/* front cover */}
        <div className="face front" style={{ width: w, height: h, transform: `translateZ(${t / 2}px)` }}>
          <CoverArt book={book} size={w} />
          <div className="book-hinge" />
          <div className="book-gloss" />
        </div>
        {/* back cover */}
        <div className="face back" style={{ width: w, height: h, transform: `rotateY(180deg) translateZ(${t / 2}px)`, background: `linear-gradient(160deg, color-mix(in srgb, ${c} 70%, black), color-mix(in srgb, ${c} 45%, black))`, fontSize: fs, color: "#f4e3b5" }}>
          <div style={{ padding: "12% 10% 8% 10%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", position: "relative" }}>
            <div>
              <div className="font-display" style={{ fontSize: "1em", fontStyle: "italic", opacity: 0.95, marginBottom: "0.5em" }}>“{book.title}”</div>
              <div style={{ fontSize: "0.62em", lineHeight: 1.55, opacity: 0.85, display: "-webkit-box", WebkitLineClamp: 7, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                {book.description || "A story worth taking home."}
              </div>
            </div>
            <div style={{ background: "#fffdf6", padding: "0.5em 0.6em", borderRadius: 3, color: "#222", width: "70%" }}>
              <div style={{ height: "2.8em", background: "repeating-linear-gradient(90deg,#222 0 1.5px,transparent 1.5px 3px,#222 3px 4px,transparent 4px 7px,#222 7px 10px,transparent 10px 11px)" }} />
              <div style={{ fontSize: "0.5em", textAlign: "center", marginTop: 2, letterSpacing: "0.1em" }}>{book.isbn || "BOOKHAVEN"}</div>
            </div>
          </div>
          <div className="book-gloss" style={{ transform: "scaleX(-1)" }} />
        </div>
        {/* spine */}
        <div
          className="face"
          style={{
            width: t, height: h, left: (w - t) / 2, top: 0, transform: `rotateY(-90deg) translateZ(${w / 2}px)`,
            background: `linear-gradient(90deg, color-mix(in srgb, ${c} 60%, black), color-mix(in srgb, ${c} 92%, white) 45%, color-mix(in srgb, ${c} 55%, black))`,
            display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden",
          }}
        >
          <div style={{ position: "absolute", left: 0, right: 0, top: "6%", height: 2, background: "#e6c778", opacity: 0.8 }} />
          <div style={{ position: "absolute", left: 0, right: 0, bottom: "6%", height: 2, background: "#e6c778", opacity: 0.8 }} />
          <div className="font-display" style={{ writingMode: "vertical-rl", fontSize: Math.max(8, t * 0.42), color: "#f6e2a8", letterSpacing: "0.08em", whiteSpace: "nowrap", maxHeight: "82%", overflow: "hidden", textOverflow: "ellipsis", textShadow: "0 1px 1px rgba(0,0,0,.5)" }}>
            {book.title}
          </div>
        </div>
        {/* page block (fore-edge) */}
        <div className="face pages-v" style={{ width: t, height: h - 6, left: (w - t) / 2, top: 3, transform: `rotateY(90deg) translateZ(${w / 2 - 2}px)` }} />
        {/* top & bottom page edges */}
        <div className="face pages-h" style={{ width: w - 4, height: t - 2, left: 2, top: (h - t + 2) / 2, transform: `rotateX(90deg) translateZ(${h / 2 - 0.5}px)` }} />
        <div className="face pages-h" style={{ width: w - 4, height: t - 2, left: 2, top: (h - t + 2) / 2, transform: `rotateX(-90deg) translateZ(${h / 2 - 0.5}px)` }} />
      </motion.div>
    </div>
  );
}
