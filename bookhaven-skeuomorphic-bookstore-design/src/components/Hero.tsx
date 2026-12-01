import { useMemo } from "react";
import { motion } from "framer-motion";
import { ArrowRight, BookOpenCheck, Sparkles } from "lucide-react";
import { BookCover3D, useTilt } from "./BookCover3D";
import { useStore } from "../store/StoreContext";
import { COVER_COLORS, hashStr } from "../lib/format";
import { useMediaQuery } from "../lib/hooks";
import type { Book } from "../types";

function Backdrop() {
  const rows = useMemo(
    () =>
      [0, 1, 2].map((r) =>
        Array.from({ length: 48 }, (_, i) => {
          const h = hashStr(`s${r}-${i}`);
          return { w: 14 + (h % 18), hgt: 74 + ((h >> 3) % 46), c: COVER_COLORS[(h >> 5) % COVER_COLORS.length], tilt: (h % 17 === 0 ? 8 : 0) };
        })
      ),
    []
  );
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className="absolute inset-0 flex flex-col justify-around pt-4 opacity-[0.42]">
        {rows.map((row, r) => (
          <div key={r} className="relative">
            <div className="flex items-end overflow-hidden px-2" style={{ filter: "blur(1.2px) saturate(.85)" }}>
              {row.map((s, i) => (
                <span key={i} className="shrink-0 rounded-t-[2px]" style={{ width: s.w, height: s.hgt, transform: s.tilt ? `rotate(${s.tilt}deg)` : undefined, transformOrigin: "bottom", background: `linear-gradient(90deg, color-mix(in srgb, ${s.c} 70%, black), ${s.c} 40%, color-mix(in srgb, ${s.c} 60%, black))`, boxShadow: "inset 0 6px 0 rgba(230,199,120,.4), inset 0 -6px 0 rgba(230,199,120,.3), 1px 0 2px rgba(0,0,0,.3)" }} />
              ))}
            </div>
            <div className="plank !h-3" />
          </div>
        ))}
      </div>
      <div className="absolute inset-0" style={{ background: "linear-gradient(90deg, #F3E9D7 0%, rgba(243,233,215,.93) 38%, rgba(243,233,215,.55) 70%, rgba(243,233,215,.7) 100%)" }} />
      <div className="absolute inset-0" style={{ background: "radial-gradient(520px 380px at 78% 20%, rgba(255,222,140,.55), transparent 70%), radial-gradient(400px 300px at 10% 100%, rgba(196,154,69,.18), transparent 70%)" }} />
      {Array.from({ length: 14 }, (_, i) => (
        <span key={i} className="dust" style={{ left: `${(i * 71) % 100}%`, top: `${40 + ((i * 37) % 55)}%`, animationDelay: `${(i * 0.9) % 7}s`, animationDuration: `${6 + (i % 5)}s` }} />
      ))}
    </div>
  );
}

function FlatBook({ color, width, label, pages, className = "", style }: { color: string; width: number; label?: string; pages?: boolean; className?: string; style?: React.CSSProperties }) {
  return (
    <div className={"flatbook " + (pages ? "pages" : "") + " " + className} style={{ ["--c" as string]: color, width, ...style }}>
      {!pages && <span className="relative z-[1] mx-auto truncate">{label}</span>}
    </div>
  );
}

function Scene({ picks }: { picks: Book[] }) {
  const tilt = useTilt(16);
  const [a, b, c, d, e] = picks;
  const small = useMediaQuery("(max-width: 639px)");
  const mid = useMediaQuery("(max-width: 1023px)");
  const scale = small ? 0.64 : mid ? 0.85 : 1;
  const W = 540, H = 520;
  if (!a) return null;
  return (
    <div style={{ width: W * scale, height: H * scale }} className="relative mx-auto lg:mx-0 lg:ml-auto" {...tilt.handlers}>
      <div style={{ width: W, height: H, transform: `scale(${scale})`, transformOrigin: "top left" }} className="absolute left-0 top-0">
        <div className="absolute inset-x-[-10px] bottom-[20px] h-[26px]"><div className="plank !h-full" /></div>
        <div className="absolute bottom-[8px] left-6 right-6 h-6 rounded-[50%] bg-black/30 blur-xl" />

        {/* floating books */}
        {d && <div className="float-a absolute left-[34px] top-[18px] z-0" style={{ ["--r" as string]: "-12deg" }}><BookCover3D book={d} width={78} rotateY={-28} rotateX={12} /></div>}
        {e && <div className="float-b absolute right-[30px] top-[44px] z-0" style={{ ["--r" as string]: "10deg" }}><BookCover3D book={e} width={88} rotateY={32} rotateX={-8} /></div>}

        {/* standing books */}
        <motion.div className="absolute bottom-[44px] left-[8px] z-[1]" initial={{ opacity: 0, y: 60, rotate: -6 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={{ delay: 0.3, type: "spring", stiffness: 70 }}>
          <BookCover3D book={b} width={150} rotateY={32} rotateX={0} />
        </motion.div>
        <motion.div className="float-a absolute bottom-[56px] left-[118px] z-[2]" initial={{ opacity: 0, y: 80 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, type: "spring", stiffness: 60 }} style={{ animationDuration: "8s" }}>
          <BookCover3D book={a} width={214} rotateY={tilt.rotateY} rotateX={tilt.rotateX} />
        </motion.div>

        {/* stack of lying books */}
        <motion.div className="absolute bottom-[44px] right-[-4px] z-[1] flex w-[250px] flex-col items-center" initial={{ opacity: 0, x: 60 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5, type: "spring", stiffness: 70 }}>
          {c && (
            <div className="mb-[-2px] -rotate-6" style={{ transformOrigin: "bottom" }}>
              <BookCover3D book={c} width={92} rotateY={-34} rotateX={0} />
            </div>
          )}
          <FlatBook color="#7a1f2b" width={236} label="Collected Works" className="-rotate-1" />
          <FlatBook color="#1f4e5f" width={214} pages className="mt-[-1px] rotate-1" style={{ marginLeft: 14 }} />
          <FlatBook color="#2f5d3a" width={248} label="Tales & Legends" className="mt-[-1px]" style={{ marginLeft: -8 }} />
          <FlatBook color="#a85a1a" width={226} pages className="mt-[-1px] -rotate-1" />
        </motion.div>
        <Sparkles className="absolute left-[44%] top-[6%] text-gold" size={26} />
      </div>
    </div>
  );
}

export function Hero() {
  const { collections, books, categories } = useStore();
  const picks = useMemo(() => {
    const pref = ["Atomic Habits", "The Alchemist", "Sapiens", "Dune", "The Hobbit"];
    const found = pref.map((t) => books.find((b) => b.title === t)).filter(Boolean) as Book[];
    const rest = collections.bestsellers.filter((b) => !found.includes(b));
    return [...found, ...rest].slice(0, 5);
  }, [books, collections.bestsellers]);

  return (
    <section className="relative overflow-hidden" aria-label="Welcome">
      <Backdrop />
      <div className="relative mx-auto grid max-w-[1320px] items-center gap-6 px-5 pb-16 pt-10 lg:grid-cols-[1.05fr_1fr] lg:pb-20 lg:pt-14">
        <div>
          <motion.span initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="plaque"><BookOpenCheck size={12} className="mr-1.5 inline -translate-y-px" />Welcome to BOOKHAVEN</motion.span>
          <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.7 }} className="font-display emboss-text mt-5 text-[2.6rem] font-extrabold leading-[1.05] text-walnut sm:text-6xl xl:text-7xl">
            Discover Your Next <span className="gold-text italic">Great Story.</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25, duration: 0.7 }} className="mt-5 max-w-xl text-base leading-relaxed text-ink-soft sm:text-lg">
            Explore thousands of books, uncover new perspectives, and bring your favorite stories home.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.7 }} className="mt-8 flex flex-wrap gap-4">
            <a href="#/shop" className="btn btn-gold !px-7 !py-3.5 text-base">Explore Books <ArrowRight size={18} /></a>
            <a href="#/shop?collection=bestsellers" className="btn btn-walnut !px-7 !py-3.5 text-base">Discover Bestsellers</a>
          </motion.div>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }} className="mt-10 grid max-w-lg grid-cols-3 gap-3">
            {[[`${books.length}+`, "Books in the demo catalog"], [String(categories.length), "Categories to explore"], ["₹499+", "Free shipping"]].map(([n, l]) => (
              <div key={l} className="neu-sm px-3 py-3 text-center">
                <div className="font-display text-xl font-bold text-walnut sm:text-2xl">{n}</div>
                <div className="text-[11px] leading-tight text-ink-soft">{l}</div>
              </div>
            ))}
          </motion.div>
        </div>
        <Scene picks={picks} />
      </div>
    </section>
  );
}
