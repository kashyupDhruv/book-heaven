import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Heart, LogOut, Menu, PackageSearch, Search, Settings2, ShoppingCart, User, X, ShieldCheck, ReceiptText } from "lucide-react";
import { Logo } from "./Logo";
import { FlatCover } from "./BookCover3D";
import { useStore } from "../store/StoreContext";
import { navigate, shopUrl } from "../lib/router";
import type { Route } from "../lib/router";
import { searchBooks } from "../lib/search";
import { money, salePrice } from "../lib/format";

const NAV = [
  { label: "Home", to: "/", match: (r: Route) => r.path === "/" },
  { label: "Shop Books", to: "/shop", match: (r: Route) => r.path === "/shop" && !r.query.get("collection") },
  { label: "Categories", to: "/categories", match: (r: Route) => r.path === "/categories" },
  { label: "Bestsellers", to: "/shop?collection=bestsellers", match: (r: Route) => r.query.get("collection") === "bestsellers" },
  { label: "New Arrivals", to: "/shop?collection=new", match: (r: Route) => r.query.get("collection") === "new" },
  { label: "Offers", to: "/offers", match: (r: Route) => r.path === "/offers" },
  { label: "About Us", to: "/about", match: (r: Route) => r.path === "/about" },
];

function SearchBox({ onDone, className = "" }: { onDone?: () => void; className?: string }) {
  const { books } = useStore();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const results = useMemo(() => (q.trim().length >= 2 ? searchBooks(books, q).slice(0, 6) : []), [books, q]);

  useEffect(() => {
    const on = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", on);
    return () => document.removeEventListener("mousedown", on);
  }, []);

  const go = (e: React.FormEvent) => {
    e.preventDefault();
    if (!q.trim()) return;
    setOpen(false);
    navigate(shopUrl({ q: q.trim() }));
    onDone?.();
  };

  return (
    <div ref={ref} className={"relative " + className}>
      <form onSubmit={go} role="search" className="relative">
        <input
          value={q}
          onChange={(e) => { setQ(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          placeholder="Search title, author, category or ISBN…"
          aria-label="Search books"
          className="w-full rounded-full border border-black/40 py-2.5 pl-4 pr-11 text-sm text-ink outline-none placeholder:text-[#9a8668] focus:ring-2 focus:ring-gold"
          style={{ background: "linear-gradient(180deg,#e9dbbf,#f6ecd6)", boxShadow: "inset 3px 3px 7px rgba(60,35,15,.45), inset -2px -2px 5px rgba(255,250,235,.6), 0 1px 0 rgba(255,224,176,.3)" }}
        />
        <button type="submit" aria-label="Search" className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-walnut active:scale-90" style={{ background: "linear-gradient(180deg,#ecd08a,#C49A45)", boxShadow: "0 2px 3px rgba(0,0,0,.35), inset 0 1px 0 rgba(255,255,255,.6)" }}>
          <Search size={16} />
        </button>
      </form>
      <AnimatePresence>
        {open && q.trim().length >= 2 && (
          <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} className="paper absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-2xl p-2">
            {results.length === 0 ? (
              <p className="px-3 py-4 text-center text-sm text-ink-soft">No books match “{q}”.</p>
            ) : (
              <>
                {results.map((b) => (
                  <a key={b.id} href={`#/book/${b.id}`} onClick={() => { setOpen(false); setQ(""); onDone?.(); }} className="flex items-center gap-3 rounded-xl p-2 hover:bg-parchment-2/60">
                    <FlatCover book={b} width={32} />
                    <span className="min-w-0 flex-1">
                      <span className="font-display block truncate text-sm font-semibold">{b.title}</span>
                      <span className="block truncate text-xs text-ink-soft">{b.author} · {b.category}</span>
                    </span>
                    <span className="text-sm font-bold text-walnut">{money(salePrice(b))}</span>
                  </a>
                ))}
                <button onClick={go} className="mt-1 w-full rounded-xl py-2 text-center text-sm font-semibold text-wood hover:bg-parchment-2/60">See all results for “{q}” →</button>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Header({ route }: { route: Route }) {
  const { cartCount, wishlist, setCartOpen, cartBump, wishBump, isAdmin, logoutDemo, resetDemo } = useStore();
  const [mobile, setMobile] = useState(false);
  const [acct, setAcct] = useState(false);
  const acctRef = useRef<HTMLDivElement>(null);

  useEffect(() => { setMobile(false); setAcct(false); }, [route.path, route.query]);
  useEffect(() => {
    const on = (e: MouseEvent) => acctRef.current && !acctRef.current.contains(e.target as Node) && setAcct(false);
    document.addEventListener("mousedown", on);
    return () => document.removeEventListener("mousedown", on);
  }, []);

  const menu = [
    { icon: User, label: "My Profile", to: "/account" },
    { icon: ReceiptText, label: "Order History", to: "/account?tab=orders" },
    { icon: PackageSearch, label: "Track an Order", to: "/track" },
    { icon: Heart, label: "My Wishlist", to: "/wishlist" },
    { icon: ShieldCheck, label: isAdmin ? "Admin Dashboard (Demo)" : "Demo Admin Access", to: "/admin" },
  ];

  return (
    <>
      <div className="leather relative z-50 px-3 py-1.5 text-center text-[11px] font-medium tracking-wide text-[#e8d29b] sm:text-xs">
        📚 Free standard shipping above ₹499 · Try code <b className="font-mono text-gold">BOOK10</b> · <span className="opacity-80">Frontend-only demo store, no real orders or payments</span>
      </div>
      <header className="wood brass-edge sticky top-0 z-50">
        <div className="mx-auto flex max-w-[1320px] items-center gap-3 px-3 py-2.5 sm:px-5 lg:gap-5">
          <button className="btn-icon on-wood lg:hidden" onClick={() => setMobile((m) => !m)} aria-label="Toggle menu" aria-expanded={mobile}>
            {mobile ? <X size={20} /> : <Menu size={20} />}
          </button>
          <a href="#/" aria-label="BOOKHAVEN home" className="shrink-0"><span className="hidden sm:block"><Logo /></span><span className="sm:hidden"><Logo compact /></span></a>

          <SearchBox className="mx-auto hidden w-full max-w-xl flex-1 md:block" />

          <div className="ml-auto flex items-center gap-2 md:ml-0">
            <a href="#/wishlist" className="btn-icon on-wood relative" aria-label={`Wishlist, ${wishlist.length} items`}>
              <Heart key={wishBump} size={20} className={wishBump ? "heartpop" : ""} />
              {wishlist.length > 0 && <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-sale px-1 text-[11px] font-bold text-white shadow">{wishlist.length}</span>}
            </a>
            <button className="btn-icon on-wood relative" onClick={() => setCartOpen(true)} aria-label={`Open cart, ${cartCount} items`}>
              <ShoppingCart key={cartBump} size={20} className={cartBump ? "bump" : ""} />
              {cartCount > 0 && <span key={"c" + cartCount} className="bump absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-gold px-1 text-[11px] font-bold text-walnut shadow">{cartCount}</span>}
            </button>
            <div ref={acctRef} className="relative">
              <button className="btn-icon on-wood" onClick={() => setAcct((a) => !a)} aria-label="Account menu" aria-expanded={acct}><User size={20} /></button>
              <AnimatePresence>
                {acct && (
                  <motion.div initial={{ opacity: 0, y: -8, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8, scale: 0.96 }} className="paper absolute right-0 top-full z-50 mt-3 w-64 rounded-2xl p-2">
                    <div className="px-3 pb-2 pt-1">
                      <p className="font-display text-sm font-bold">Demo Account</p>
                      <p className="text-[11px] text-ink-soft">Local-only profile, not a secure account.</p>
                    </div>
                    {menu.map((m) => (
                      <a key={m.label} href={"#" + m.to} className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium hover:bg-parchment-2/60"><m.icon size={16} className="text-wood" />{m.label}</a>
                    ))}
                    <div className="dash my-1.5 opacity-60" />
                    <button onClick={() => { logoutDemo(); setAcct(false); }} className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium hover:bg-parchment-2/60"><LogOut size={16} className="text-wood" />Logout / reset session</button>
                    <button onClick={() => { if (window.confirm("Reset ALL demo data (cart, wishlist, orders, catalog edits)?")) { resetDemo(); setAcct(false); } }} className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-sale hover:bg-sale/10"><Settings2 size={16} />Reset demo data</button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        <div className="hidden border-t border-black/30 lg:block" style={{ background: "linear-gradient(180deg, rgba(0,0,0,.22), rgba(0,0,0,.08))", boxShadow: "inset 0 1px 0 rgba(255,224,176,.12)" }}>
          <nav className="mx-auto flex max-w-[1320px] items-center justify-center gap-1.5 px-5 py-1.5" aria-label="Main">
            {NAV.map((n) => (
              <a key={n.label} href={"#" + n.to} className={"nav-plate " + (n.match(route) ? "active" : "")}>{n.label}</a>
            ))}
          </nav>
        </div>

        <AnimatePresence>
          {mobile && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden border-t border-black/30 lg:hidden">
              <div className="mx-auto max-w-[1320px] space-y-3 px-4 py-4">
                <SearchBox className="md:hidden" onDone={() => setMobile(false)} />
                <nav className="grid grid-cols-2 gap-2" aria-label="Mobile">
                  {NAV.map((n) => (
                    <a key={n.label} href={"#" + n.to} className={"nav-plate !py-3 text-center " + (n.match(route) ? "active" : "")} style={n.match(route) ? undefined : { background: "rgba(0,0,0,.18)" }}>{n.label}</a>
                  ))}
                </nav>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
