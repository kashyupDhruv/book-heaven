import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, ShoppingBag, Tag, Trash2, X, Truck } from "lucide-react";
import { useStore } from "../store/StoreContext";
import { FlatCover } from "./BookCover3D";
import { ReceiptHeader, ReceiptRows } from "./Receipt";
import { FREE_SHIP_ABOVE, money, salePrice } from "../lib/format";
import { navigate } from "../lib/router";

export function CartDrawer() {
  const { cartOpen, setCartOpen, lines, pricing, couponObj, appliedCode, applyCoupon, removeCoupon, coupons, setQty, removeFromCart, clearCart, cartCount } = useStore();
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const p = pricing("standard");

  useEffect(() => {
    if (!cartOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setCartOpen(false);
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [cartOpen, setCartOpen]);

  const submit = (c = code) => {
    const r = applyCoupon(c);
    setMsg({ ok: r.ok, text: r.message });
    if (r.ok) setCode("");
  };

  const afterCoupon = p.saleTotal - p.couponDiscount;
  const remain = Math.max(0, FREE_SHIP_ABOVE - afterCoupon);
  const pct = Math.min(100, (afterCoupon / FREE_SHIP_ABOVE) * 100);

  return (
    <AnimatePresence>
      {cartOpen && (
        <div className="fixed inset-0 z-[70]" role="dialog" aria-modal="true" aria-label="Shopping cart">
          <motion.div className="absolute inset-0 bg-walnut/60 backdrop-blur-[3px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setCartOpen(false)} />
          <motion.aside
            className="parchment absolute right-0 top-0 flex h-full w-full max-w-[440px] flex-col shadow-[-20px_0_50px_rgba(30,15,5,.5)]"
            initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", stiffness: 260, damping: 30 }}
          >
            <header className="wood brass-edge flex items-center justify-between px-5 py-4">
              <h2 className="font-display flex items-center gap-2 text-xl font-bold text-[#f6e2a8]"><ShoppingBag size={22} /> Your Cart <span className="rounded-full bg-gold px-2 py-0.5 text-xs text-walnut">{cartCount}</span></h2>
              <button onClick={() => setCartOpen(false)} className="btn-icon on-wood" aria-label="Close cart"><X size={20} /></button>
            </header>

            <div className="flex-1 overflow-y-auto px-4 py-5">
              {lines.length === 0 ? (
                <div className="paper flex flex-col items-center rounded-2xl px-6 py-12 text-center">
                  <motion.div animate={{ y: [0, -8, 0] }} transition={{ repeat: Infinity, duration: 3 }} className="mb-4 text-6xl">📚</motion.div>
                  <h3 className="font-display text-xl font-bold">Your cart is empty</h3>
                  <p className="mt-1 text-sm text-ink-soft">Every great story starts with a single page. Find yours.</p>
                  <button className="btn btn-gold mt-6" onClick={() => { setCartOpen(false); navigate("/shop"); }}>Browse Books</button>
                </div>
              ) : (
                <div className="receipt-wrap"><div className="receipt receipt-top-zig">
                  <ReceiptHeader sub="YOUR ORDER" />
                  <div className="receipt-zig px-4 pb-6">
                    <div className="mt-3 rounded-lg bg-parchment/70 px-3 py-2 text-[11px]">
                      <div className="flex items-center gap-1.5 font-semibold"><Truck size={13} /> {remain > 0 ? <>Add {money(remain)} more for FREE shipping</> : <span className="text-success">You've unlocked FREE shipping!</span>}</div>
                      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[#d9c9a8] shadow-inner">
                        <motion.div className="h-full rounded-full" style={{ background: "linear-gradient(90deg,#C49A45,#ecd08a)" }} animate={{ width: pct + "%" }} />
                      </div>
                    </div>

                    <ul className="mt-2 divide-y divide-dashed divide-walnut/25">
                      <AnimatePresence initial={false}>
                        {lines.map((l) => (
                          <motion.li key={l.book.id} layout initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, x: 80, height: 0 }} className="flex gap-3 overflow-hidden py-3 font-body">
                            <a href={`#/book/${l.book.id}`} onClick={() => setCartOpen(false)} className="shrink-0 self-start"><FlatCover book={l.book} width={50} /></a>
                            <div className="min-w-0 flex-1">
                              <a href={`#/book/${l.book.id}`} onClick={() => setCartOpen(false)} className="font-display line-clamp-2 text-sm font-semibold leading-tight hover:text-wood">{l.book.title}</a>
                              <p className="truncate text-[11px] text-ink-soft">{l.book.author}{l.format ? ` · ${l.format}` : ""}</p>
                              <div className="mt-2 flex items-center gap-2">
                                <div className="neu-in flex items-center rounded-lg">
                                  <button className="flex h-7 w-7 items-center justify-center rounded-lg active:scale-90" onClick={() => setQty(l.book.id, l.qty - 1)} aria-label="Decrease quantity"><Minus size={14} /></button>
                                  <span className="w-6 text-center text-sm font-bold tabular-nums">{l.qty}</span>
                                  <button className="flex h-7 w-7 items-center justify-center rounded-lg active:scale-90" onClick={() => setQty(l.book.id, l.qty + 1)} aria-label="Increase quantity"><Plus size={14} /></button>
                                </div>
                                <button className="rounded-lg p-1.5 text-sale hover:bg-sale/10 active:scale-90" onClick={() => removeFromCart(l.book.id)} aria-label={`Remove ${l.book.title}`}><Trash2 size={16} /></button>
                              </div>
                            </div>
                            <div className="text-right text-sm">
                              <div className="font-bold tabular-nums">{money(salePrice(l.book) * l.qty)}</div>
                              {l.book.discount > 0 && <div className="text-[11px] text-ink-soft line-through tabular-nums">{money(l.book.price * l.qty)}</div>}
                            </div>
                          </motion.li>
                        ))}
                      </AnimatePresence>
                    </ul>

                    <div className="dash my-2" />
                    {/* coupon */}
                    <div className="font-body">
                      <label className="label flex items-center gap-1"><Tag size={12} /> Coupon code</label>
                      {couponObj && appliedCode ? (
                        <div className="flex items-center justify-between rounded-lg border-2 border-dashed border-success/60 bg-success/10 px-3 py-2 text-sm">
                          <span><b className="font-mono">{appliedCode}</b> applied · saves {money(p.couponDiscount)}</span>
                          <button className="text-xs font-bold text-sale underline" onClick={() => { removeCoupon(); setMsg(null); }}>Remove</button>
                        </div>
                      ) : (
                        <>
                          <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); submit(); }}>
                            <input className="input !py-2 font-mono uppercase" placeholder="e.g. BOOK10" value={code} onChange={(e) => setCode(e.target.value)} aria-label="Coupon code" />
                            <button className="btn btn-walnut btn-sm" type="submit">Apply</button>
                          </form>
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {coupons.filter((c) => c.active).map((c) => (
                              <button key={c.code} type="button" className="chip !font-mono !text-[11px]" title={c.description} onClick={() => { setCode(c.code); submit(c.code); }}>{c.code}</button>
                            ))}
                          </div>
                        </>
                      )}
                      {msg && <p className={"mt-1.5 text-xs font-semibold " + (msg.ok ? "text-success" : "text-sale")} role="status">{msg.text}</p>}
                    </div>
                    <div className="dash my-3" />
                    <ReceiptRows pricing={p} coupon={appliedCode} deliveryLabel="Standard shipping" />
                    <div className="barcode mx-auto mt-4 w-4/5 opacity-70" />
                    <p className="mt-1 text-center text-[10px] tracking-[0.3em] text-ink-soft">DEMO · NOT A REAL BILL</p>
                  </div>
                </div></div>
              )}
            </div>

            {lines.length > 0 && (
              <footer className="leather border-t-2 border-gold/60 px-4 py-4">
                <div className="mb-3 flex items-baseline justify-between text-[#f6e2a8]">
                  <span className="text-sm">Total payable</span>
                  <span className="font-display text-2xl font-bold">{money(p.total)}</span>
                </div>
                <div className="flex gap-2">
                  <button className="btn btn-paper btn-sm" onClick={() => clearCart()}><Trash2 size={15} /> Clear</button>
                  <button className="btn btn-gold flex-1" onClick={() => { setCartOpen(false); navigate("/checkout"); }}>Proceed to Checkout</button>
                </div>
              </footer>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
