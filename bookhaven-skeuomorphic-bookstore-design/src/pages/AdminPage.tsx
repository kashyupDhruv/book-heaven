import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BarChart3, BookPlus, Boxes, LogOut, Pencil, Percent, ShieldCheck, Tags, Trash2, X, Package, Plus } from "lucide-react";
import { EmptyState, PageBanner } from "../components/Section";
import { FlatCover } from "../components/BookCover3D";
import { CategoryIcon, ICON_KEYS } from "../components/icons";
import { useStore } from "../store/StoreContext";
import { colorFor, fmtDate, money, salePrice, uid } from "../lib/format";
import { matchesQuery } from "../lib/search";
import { ORDER_STATUSES } from "../types";
import type { Book, Coupon } from "../types";

const TABS = [
  { id: "dash", label: "Dashboard", icon: BarChart3 },
  { id: "books", label: "Books", icon: Boxes },
  { id: "cats", label: "Categories", icon: Tags },
  { id: "offers", label: "Offers", icon: Percent },
  { id: "orders", label: "Orders", icon: Package },
] as const;
type Tab = (typeof TABS)[number]["id"];

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <div className="fixed inset-0 z-[90] flex items-start justify-center overflow-y-auto p-4" role="dialog" aria-modal="true" aria-label={title}>
      <motion.div className="fixed inset-0 bg-walnut/65 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
      <motion.div className="paper relative my-8 w-full max-w-2xl rounded-3xl p-6 sm:p-8" initial={{ opacity: 0, y: 40, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 30 }}>
        <button className="btn-icon on-paper absolute right-4 top-4 !h-9 !w-9" onClick={onClose} aria-label="Close"><X size={17} /></button>
        <h2 className="font-display mb-5 pr-10 text-2xl font-bold">{title}</h2>
        {children}
      </motion.div>
    </div>
  );
}

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return <div className="neu p-5"><p className="label !mb-1">{label}</p><p className="font-display text-3xl font-bold text-walnut">{value}</p>{sub && <p className="text-xs text-ink-soft">{sub}</p>}</div>;
}

function Bar({ label, value, max, text }: { label: string; value: number; max: number; text: string }) {
  return (
    <div className="flex items-center gap-3 text-sm"><span className="w-32 shrink-0 truncate sm:w-44">{label}</span>
      <div className="neu-in h-3 flex-1 overflow-hidden !rounded-full"><motion.div className="h-full rounded-full" style={{ background: "linear-gradient(90deg,#8c6a22,#C49A45,#ecd08a)" }} initial={{ width: 0 }} animate={{ width: max ? (value / max) * 100 + "%" : 0 }} /></div>
      <span className="w-20 shrink-0 text-right font-semibold tabular-nums">{text}</span></div>
  );
}

function Dashboard() {
  const { orders, bookById, books, addSampleOrders } = useStore();
  const s = useMemo(() => {
    const revenue = orders.reduce((a, o) => a + o.pricing.total, 0);
    const items = orders.reduce((a, o) => a + o.items.reduce((x, i) => x + i.qty, 0), 0);
    const byStatus = ORDER_STATUSES.map((_, i) => orders.filter((o) => o.status === i).length);
    const cat: Record<string, number> = {};
    const top: Record<string, { title: string; qty: number; rev: number }> = {};
    orders.forEach((o) => o.items.forEach((i) => {
      const c = bookById(i.id)?.category ?? "Other";
      cat[c] = (cat[c] || 0) + i.price * i.qty;
      top[i.id] = { title: i.title, qty: (top[i.id]?.qty ?? 0) + i.qty, rev: (top[i.id]?.rev ?? 0) + i.price * i.qty };
    }));
    return { revenue, items, byStatus, cat: Object.entries(cat).sort((a, b) => b[1] - a[1]).slice(0, 6), top: Object.values(top).sort((a, b) => b.qty - a.qty).slice(0, 5), delivered: byStatus[5] };
  }, [orders, bookById]);
  const lowStock = books.filter((b) => b.stock <= 5).length;
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Demo revenue" value={money(s.revenue)} sub="Sum of demo orders" />
        <Stat label="Orders" value={String(orders.length)} sub={`${s.delivered} delivered`} />
        <Stat label="Avg. order value" value={money(orders.length ? s.revenue / orders.length : 0)} />
        <Stat label="Books sold" value={String(s.items)} sub={`${lowStock} titles low / out of stock`} />
      </div>
      {orders.length === 0 && (
        <div className="neu-in flex flex-wrap items-center justify-between gap-3 p-5"><p className="text-sm">No demo orders yet. Place one via checkout, or generate sample data to explore the statistics.</p><button className="btn btn-gold btn-sm" onClick={addSampleOrders}>Generate 5 sample orders</button></div>
      )}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="neu space-y-3 p-6"><h3 className="font-display text-lg font-bold">Orders by status</h3>{ORDER_STATUSES.map((st, i) => <Bar key={st} label={st} value={s.byStatus[i]} max={Math.max(1, ...s.byStatus)} text={String(s.byStatus[i])} />)}</div>
        <div className="neu space-y-3 p-6"><h3 className="font-display text-lg font-bold">Revenue by category</h3>{s.cat.length === 0 ? <p className="text-sm text-ink-soft">No data yet.</p> : s.cat.map(([c, v]) => <Bar key={c} label={c} value={v} max={s.cat[0][1]} text={money(v)} />)}</div>
      </div>
      <div className="neu p-6"><h3 className="font-display mb-3 text-lg font-bold">Top selling books</h3>{s.top.length === 0 ? <p className="text-sm text-ink-soft">No data yet.</p> : <ol className="space-y-2 text-sm">{s.top.map((t, i) => <li key={t.title} className="flex items-center gap-3"><span className="flex h-7 w-7 items-center justify-center rounded-full bg-wood text-xs font-bold text-[#f6e2a8]">{i + 1}</span><span className="flex-1 truncate">{t.title}</span><span className="text-ink-soft">{t.qty} sold</span><b className="w-20 text-right">{money(t.rev)}</b></li>)}</ol>}</div>
    </div>
  );
}

function PriceInput({ value, onCommit, max, label }: { value: number; onCommit: (n: number) => void; max?: number; label: string }) {
  const [v, setV] = useState(String(value));
  const [prev, setPrev] = useState(value);
  if (prev !== value) { setPrev(value); setV(String(value)); }
  const commit = () => { const n = Number(v); if (!isNaN(n) && n >= 0 && (max === undefined || n <= max) && n !== value) onCommit(Math.round(n)); else setV(String(value)); };
  return <input aria-label={label} className="input !w-24 !px-2 !py-1.5 text-sm" inputMode="numeric" value={v} onChange={(e) => setV(e.target.value.replace(/\D/g, ""))} onBlur={commit} onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()} />;
}

function BookForm({ initial, onClose }: { initial: Book | null; onClose: () => void }) {
  const { categories, saveBook, toast } = useStore();
  const [b, setB] = useState<Book>(() => initial ?? {
    id: uid("bk-"), title: "", author: "", category: categories[0]?.name ?? "Fiction", description: "", price: 499, discount: 10, rating: 0, ratingCount: 0,
    popularity: 10, stock: 20, isbn: "", cover: "", publisher: "Independent Press", language: "English", pages: 250, pubDate: new Date().toISOString().slice(0, 7),
    formats: ["Paperback"], color: "", bestseller: false, trending: false, editorPick: false, addedAt: Date.now(),
  });
  const set = <K extends keyof Book>(k: K, v: Book[K]) => setB((x) => ({ ...x, [k]: v }));
  const num = (k: "price" | "discount" | "stock" | "pages") => (e: React.ChangeEvent<HTMLInputElement>) => set(k, Number(e.target.value.replace(/\D/g, "")) as never);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!b.title.trim() || !b.author.trim()) return toast("Title and author are required", "error");
    if (b.price <= 0) return toast("Price must be greater than 0", "error");
    if (b.discount < 0 || b.discount > 90) return toast("Discount must be between 0 and 90", "error");
    if (!b.formats.length) return toast("Select at least one format", "error");
    saveBook({ ...b, title: b.title.trim(), author: b.author.trim(), color: b.color || colorFor(b.title), cover: b.cover.trim() });
    onClose();
  };
  const F = ({ l, children, full }: { l: string; children: ReactNode; full?: boolean }) => <div className={full ? "sm:col-span-2" : ""}><label className="label">{l}</label>{children}</div>;
  return (
    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
      <F l="Title" full><input className="input" value={b.title} onChange={(e) => set("title", e.target.value)} /></F>
      <F l="Author"><input className="input" value={b.author} onChange={(e) => set("author", e.target.value)} /></F>
      <F l="Category"><select className="input" value={b.category} onChange={(e) => set("category", e.target.value)}>{categories.map((c) => <option key={c.name}>{c.name}</option>)}</select></F>
      <F l="Description" full><textarea rows={3} className="input resize-none" value={b.description} onChange={(e) => set("description", e.target.value)} /></F>
      <F l="MRP (₹)"><input className="input" inputMode="numeric" value={b.price} onChange={num("price")} /></F>
      <F l="Discount (%)"><input className="input" inputMode="numeric" value={b.discount} onChange={num("discount")} /></F>
      <F l="Stock"><input className="input" inputMode="numeric" value={b.stock} onChange={num("stock")} /></F>
      <F l="Pages"><input className="input" inputMode="numeric" value={b.pages} onChange={num("pages")} /></F>
      <F l="ISBN"><input className="input" value={b.isbn} onChange={(e) => set("isbn", e.target.value)} /></F>
      <F l="Publisher"><input className="input" value={b.publisher} onChange={(e) => set("publisher", e.target.value)} /></F>
      <F l="Publication (YYYY-MM)"><input className="input" value={b.pubDate} onChange={(e) => set("pubDate", e.target.value)} placeholder="2024-05" /></F>
      <F l="Language"><input className="input" value={b.language} onChange={(e) => set("language", e.target.value)} /></F>
      <F l="Cover image URL (optional, falls back to a generated cover)" full><input className="input" value={b.cover} onChange={(e) => set("cover", e.target.value)} placeholder="https://…" /></F>
      <F l="Formats" full><div className="flex flex-wrap gap-4 text-sm">{["Hardcover", "Paperback", "eBook (demo)"].map((f) => <label key={f} className="flex items-center gap-2"><input type="checkbox" className="accent-[#6B4226]" checked={b.formats.includes(f)} onChange={(e) => set("formats", e.target.checked ? [...b.formats, f] : b.formats.filter((x) => x !== f))} />{f}</label>)}</div></F>
      <F l="Featured in" full><div className="flex flex-wrap gap-4 text-sm">{([["bestseller", "Bestsellers"], ["trending", "Trending"], ["editorPick", "Editor's Picks"]] as const).map(([k, l]) => <label key={k} className="flex items-center gap-2"><input type="checkbox" className="accent-[#6B4226]" checked={b[k]} onChange={(e) => set(k, e.target.checked)} />{l}</label>)}</div></F>
      <div className="flex justify-end gap-3 sm:col-span-2"><button type="button" className="btn btn-paper" onClick={onClose}>Cancel</button><button type="submit" className="btn btn-gold">{initial ? "Save changes" : "Add book"}</button></div>
    </form>
  );
}

function BooksTab() {
  const { books, saveBook, deleteBook } = useStore();
  const [q, setQ] = useState("");
  const [edit, setEdit] = useState<Book | null | "new">(null);
  const list = books.filter((b) => matchesQuery(b, q));
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <input className="input max-w-xs" placeholder="Filter books…" aria-label="Filter books" value={q} onChange={(e) => setQ(e.target.value)} />
        <span className="text-sm text-ink-soft">{list.length} of {books.length}</span>
        <button className="btn btn-gold btn-sm ml-auto" onClick={() => setEdit("new")}><BookPlus size={16} /> Add new book</button>
      </div>
      <div className="neu overflow-x-auto p-2">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead><tr className="text-xs uppercase tracking-wider text-ink-soft"><th className="p-3">Book</th><th className="p-3">MRP ₹</th><th className="p-3">Disc %</th><th className="p-3">Sale</th><th className="p-3">Stock</th><th className="p-3 text-right">Actions</th></tr></thead>
          <tbody>
            {list.slice(0, 60).map((b) => (
              <tr key={b.id} className="border-t border-walnut/10">
                <td className="p-3"><div className="flex items-center gap-3"><FlatCover book={b} width={34} /><div className="min-w-0"><p className="font-display max-w-[240px] truncate font-semibold">{b.title}</p><p className="text-xs text-ink-soft">{b.category}</p></div></div></td>
                <td className="p-3"><PriceInput label={`MRP of ${b.title}`} value={b.price} onCommit={(n) => n > 0 && saveBook({ ...b, price: n })} /></td>
                <td className="p-3"><PriceInput label={`Discount of ${b.title}`} value={b.discount} max={90} onCommit={(n) => saveBook({ ...b, discount: n })} /></td>
                <td className="p-3 font-bold">{money(salePrice(b))}</td>
                <td className="p-3"><PriceInput label={`Stock of ${b.title}`} value={b.stock} onCommit={(n) => saveBook({ ...b, stock: n })} /></td>
                <td className="p-3"><div className="flex justify-end gap-1.5"><button className="btn-icon on-paper !h-9 !w-9" aria-label={`Edit ${b.title}`} onClick={() => setEdit(b)}><Pencil size={15} /></button><button className="btn-icon on-paper !h-9 !w-9 !text-sale" aria-label={`Delete ${b.title}`} onClick={() => window.confirm(`Delete "${b.title}"?`) && deleteBook(b.id)}><Trash2 size={15} /></button></div></td>
              </tr>
            ))}
          </tbody>
        </table>
        {list.length === 0 && <p className="p-8 text-center text-ink-soft">No books match.</p>}
        {list.length > 60 && <p className="p-3 text-center text-xs text-ink-soft">Showing first 60. Use the filter to narrow down.</p>}
      </div>
      <p className="mt-2 text-xs text-ink-soft">Tip: edit MRP, discount or stock inline and press Enter or click away to save.</p>
      <AnimatePresence>{edit && <Modal title={edit === "new" ? "Add a new book" : `Edit: ${edit.title}`} onClose={() => setEdit(null)}><BookForm initial={edit === "new" ? null : edit} onClose={() => setEdit(null)} /></Modal>}</AnimatePresence>
    </div>
  );
}

function CategoriesTab() {
  const { categories, books, addCategory, renameCategory, deleteCategory, toast } = useStore();
  const [draft, setDraft] = useState({ name: "", icon: "BookMarked", blurb: "" });
  const [editing, setEditing] = useState<string | null>(null);
  const [ed, setEd] = useState({ name: "", icon: "BookMarked", blurb: "" });
  const err = (e: string | null) => e && toast(e, "error");
  return (
    <div className="space-y-6">
      <form className="neu grid gap-3 p-5 sm:grid-cols-[1fr_160px_1.5fr_auto]" onSubmit={(e) => { e.preventDefault(); const r = addCategory(draft); if (r) err(r); else { setDraft({ name: "", icon: "BookMarked", blurb: "" }); toast("Category added"); } }}>
        <input className="input" placeholder="New category name" aria-label="Category name" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
        <select className="input" aria-label="Icon" value={draft.icon} onChange={(e) => setDraft({ ...draft, icon: e.target.value })}>{ICON_KEYS.map((k) => <option key={k}>{k}</option>)}</select>
        <input className="input" placeholder="Short description" aria-label="Description" value={draft.blurb} onChange={(e) => setDraft({ ...draft, blurb: e.target.value })} />
        <button className="btn btn-gold btn-sm" type="submit"><Plus size={15} /> Add</button>
      </form>
      <ul className="grid gap-3 md:grid-cols-2">
        {categories.map((c) => {
          const n = books.filter((b) => b.category === c.name).length;
          return (
            <li key={c.name} className="neu-sm p-4">
              {editing === c.name ? (
                <div className="space-y-2">
                  <input className="input" aria-label="Category name" value={ed.name} onChange={(e) => setEd({ ...ed, name: e.target.value })} />
                  <select className="input" aria-label="Icon" value={ed.icon} onChange={(e) => setEd({ ...ed, icon: e.target.value })}>{ICON_KEYS.map((k) => <option key={k}>{k}</option>)}</select>
                  <input className="input" aria-label="Description" value={ed.blurb} onChange={(e) => setEd({ ...ed, blurb: e.target.value })} />
                  <div className="flex gap-2"><button className="btn btn-gold btn-sm" onClick={() => { const r = renameCategory(c.name, ed); if (r) err(r); else setEditing(null); }}>Save</button><button className="btn btn-paper btn-sm" onClick={() => setEditing(null)}>Cancel</button></div>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-wood text-[#f6e2a8]"><CategoryIcon name={c.icon} size={20} /></span>
                  <div className="min-w-0 flex-1"><p className="font-display font-bold">{c.name}</p><p className="truncate text-xs text-ink-soft">{n} books · {c.blurb}</p></div>
                  <button className="btn-icon on-paper !h-9 !w-9" aria-label={`Edit ${c.name}`} onClick={() => { setEditing(c.name); setEd({ ...c }); }}><Pencil size={15} /></button>
                  <button className="btn-icon on-paper !h-9 !w-9 !text-sale" aria-label={`Delete ${c.name}`} onClick={() => { if (window.confirm(`Delete category "${c.name}"?`)) { const r = deleteCategory(c.name); if (r) err(r); } }}><Trash2 size={15} /></button>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function OffersTab() {
  const { coupons, saveCoupon, deleteCoupon, categories, setCategoryDiscount, toast } = useStore();
  const [c, setC] = useState<Coupon>({ code: "", type: "percent", value: 10, minOrder: 0, active: true, description: "" });
  const [cat, setCat] = useState(categories[0]?.name ?? "");
  const [pct, setPct] = useState("20");
  const add = (e: React.FormEvent) => {
    e.preventDefault();
    const code = c.code.trim().toUpperCase();
    if (!/^[A-Z0-9]{3,16}$/.test(code)) return toast("Code must be 3–16 letters/numbers", "error");
    if (coupons.some((x) => x.code === code)) return toast("That code already exists", "error");
    if (c.value <= 0 || (c.type === "percent" && c.value > 90)) return toast("Enter a valid value", "error");
    saveCoupon({ ...c, code, description: c.description || (c.type === "percent" ? `${c.value}% off` : `₹${c.value} off`) + (c.minOrder ? ` above ₹${c.minOrder}` : "") });
    setC({ code: "", type: "percent", value: 10, minOrder: 0, active: true, description: "" });
    toast("Coupon created");
  };
  return (
    <div className="space-y-8">
      <div>
        <h3 className="font-display mb-3 text-xl font-bold">Coupons</h3>
        <div className="neu overflow-x-auto p-2">
          <table className="w-full min-w-[640px] text-left text-sm"><thead><tr className="text-xs uppercase tracking-wider text-ink-soft"><th className="p-3">Code</th><th className="p-3">Offer</th><th className="p-3">Min order</th><th className="p-3">Active</th><th className="p-3" /></tr></thead>
            <tbody>{coupons.map((x) => (
              <tr key={x.code} className="border-t border-walnut/10"><td className="p-3 font-mono font-bold">{x.code}</td><td className="p-3">{x.type === "percent" ? x.value + "%" : "₹" + x.value} <span className="text-xs text-ink-soft">{x.oncePerCustomer ? "(first order)" : ""}</span></td><td className="p-3">₹{x.minOrder}</td>
                <td className="p-3"><label className="flex cursor-pointer items-center gap-2"><input type="checkbox" className="h-4 w-4 accent-[#47845C]" checked={x.active} onChange={(e) => saveCoupon({ ...x, active: e.target.checked })} />{x.active ? "On" : "Off"}</label></td>
                <td className="p-3 text-right"><button className="btn-icon on-paper !h-9 !w-9 !text-sale" aria-label={`Delete ${x.code}`} onClick={() => window.confirm(`Delete ${x.code}?`) && deleteCoupon(x.code)}><Trash2 size={15} /></button></td></tr>
            ))}</tbody></table>
        </div>
        <form onSubmit={add} className="neu-in mt-4 grid gap-3 p-5 sm:grid-cols-5">
          <div className="sm:col-span-1"><label className="label">Code</label><input className="input font-mono uppercase" value={c.code} onChange={(e) => setC({ ...c, code: e.target.value })} placeholder="SUMMER15" /></div>
          <div><label className="label">Type</label><select className="input" value={c.type} onChange={(e) => setC({ ...c, type: e.target.value as Coupon["type"] })}><option value="percent">Percent</option><option value="flat">Flat ₹</option></select></div>
          <div><label className="label">Value</label><input className="input" inputMode="numeric" value={c.value} onChange={(e) => setC({ ...c, value: Number(e.target.value.replace(/\D/g, "")) })} /></div>
          <div><label className="label">Min order ₹</label><input className="input" inputMode="numeric" value={c.minOrder} onChange={(e) => setC({ ...c, minOrder: Number(e.target.value.replace(/\D/g, "")) })} /></div>
          <div className="flex items-end"><button className="btn btn-gold btn-sm w-full" type="submit"><Plus size={15} /> Create</button></div>
        </form>
      </div>
      <div>
        <h3 className="font-display mb-3 text-xl font-bold">Category-wide discount</h3>
        <div className="neu-in flex flex-wrap items-end gap-3 p-5">
          <div className="min-w-[200px] flex-1"><label className="label">Category</label><select className="input" value={cat} onChange={(e) => setCat(e.target.value)}>{categories.map((x) => <option key={x.name}>{x.name}</option>)}</select></div>
          <div className="w-28"><label className="label">Discount %</label><input className="input" inputMode="numeric" value={pct} onChange={(e) => setPct(e.target.value.replace(/\D/g, ""))} /></div>
          <button className="btn btn-gold btn-sm" onClick={() => { const n = Number(pct); if (n > 90) return toast("Max 90%", "error"); setCategoryDiscount(cat, n); }}>Apply to all books</button>
        </div>
        <p className="mt-2 text-xs text-ink-soft">Books discounted 30% or more automatically appear in “Special Offers”.</p>
      </div>
    </div>
  );
}

function OrdersTab() {
  const { orders, updateOrderStatus, addSampleOrders } = useStore();
  if (orders.length === 0) return <EmptyState icon="📦" title="No demo orders" text="Place an order through checkout, or generate sample orders."><button className="btn btn-gold" onClick={addSampleOrders}>Generate sample orders</button></EmptyState>;
  return (
    <div className="neu overflow-x-auto p-2">
      <table className="w-full min-w-[760px] text-left text-sm">
        <thead><tr className="text-xs uppercase tracking-wider text-ink-soft"><th className="p-3">Order</th><th className="p-3">Customer</th><th className="p-3">Date</th><th className="p-3">Total</th><th className="p-3">Status</th><th className="p-3" /></tr></thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o.id} className="border-t border-walnut/10">
              <td className="p-3 font-mono font-bold">{o.id}</td><td className="p-3">{o.customer.name}<p className="text-xs text-ink-soft">{o.items.length} line items</p></td><td className="p-3">{fmtDate(o.createdAt)}</td><td className="p-3 font-bold">{money(o.pricing.total)}</td>
              <td className="p-3"><select aria-label={`Status of ${o.id}`} className="input !w-44 !py-1.5 text-sm" value={o.status} onChange={(e) => updateOrderStatus(o.id, Number(e.target.value))}>{ORDER_STATUSES.map((s, i) => <option key={s} value={i}>{s}</option>)}</select></td>
              <td className="p-3"><a className="btn btn-paper btn-sm" href={`#/track?id=${o.id}`}>Track</a></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function AdminPage() {
  const { isAdmin, setAdmin } = useStore();
  const [tab, setTab] = useState<Tab>("dash");
  if (!isAdmin) {
    return (
      <div className="px-5 py-16">
        <div className="paper mx-auto max-w-lg rounded-3xl p-8 text-center">
          <ShieldCheck size={46} className="mx-auto text-wood" />
          <h1 className="font-display mt-3 text-3xl font-bold">Demo Admin Access</h1>
          <p className="mt-2 text-ink-soft">This optional dashboard lets you manage the demo store: books, categories, offers and orders. It has <b>no password or real authentication</b>. It's just a demo switch, and all changes are saved only in this browser.</p>
          <button className="btn btn-gold mt-6" onClick={() => setAdmin(true)}>Enter demo admin mode</button>
        </div>
      </div>
    );
  }
  return (
    <div>
      <PageBanner eyebrow="Demo mode · no real authentication" title="Store Management">
        <button className="btn btn-paper btn-sm mt-4" onClick={() => setAdmin(false)}><LogOut size={15} /> Exit admin mode</button>
      </PageBanner>
      <div className="mx-auto max-w-[1320px] px-5 py-8">
        <div className="mb-6 flex gap-2 overflow-x-auto pb-2" role="tablist">
          {TABS.map((t) => (
            <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)} className={"btn btn-sm !mb-0 " + (tab === t.id ? "btn-walnut" : "btn-paper")}><t.icon size={15} />{t.label}</button>
          ))}
        </div>
        {tab === "dash" && <Dashboard />}
        {tab === "books" && <BooksTab />}
        {tab === "cats" && <CategoriesTab />}
        {tab === "offers" && <OffersTab />}
        {tab === "orders" && <OrdersTab />}
      </div>
    </div>
  );
}
