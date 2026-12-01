import { useState } from "react";
import { Heart, LogOut, MapPin, Package, Plus, RotateCcw, Settings, ShieldCheck, Trash2, User, Pencil } from "lucide-react";
import { EmptyState, PageBanner } from "../components/Section";
import { FlatCover } from "../components/BookCover3D";
import { useStore } from "../store/StoreContext";
import { fmtDate, money, salePrice, uid } from "../lib/format";
import { ORDER_STATUSES } from "../types";
import type { Address } from "../types";
import type { Route } from "../lib/router";

const TABS = [
  { id: "profile", label: "Profile", icon: User },
  { id: "addresses", label: "Saved Addresses", icon: MapPin },
  { id: "orders", label: "Order History", icon: Package },
  { id: "wishlist", label: "Wishlist", icon: Heart },
  { id: "settings", label: "Demo Session", icon: Settings },
];

const blank = (): Address => ({ id: uid("addr-"), label: "Home", house: "", street: "", city: "", state: "", pin: "" });

function ProfileTab() {
  const { profile, saveProfile, toast } = useStore();
  const [f, setF] = useState({ name: profile.name, email: profile.email, phone: profile.phone });
  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (f.name.trim().length < 2) return toast("Please enter a valid name", "error");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email)) return toast("Please enter a valid email", "error");
    if (!/^\d{10}$/.test(f.phone.replace(/[\s-]/g, ""))) return toast("Phone must be 10 digits", "error");
    saveProfile(f);
  };
  return (
    <form onSubmit={save} className="space-y-4">
      <div className="flex items-center gap-4">
        <span className="font-display flex h-20 w-20 items-center justify-center rounded-full text-3xl font-bold text-walnut" style={{ background: "radial-gradient(circle at 30% 25%,#f7e3a6,#C49A45 60%,#8c6a22)", boxShadow: "0 6px 12px rgba(59,36,23,.4), inset 0 2px 0 rgba(255,255,255,.7)" }}>{(profile.name[0] || "D").toUpperCase()}</span>
        <div><h2 className="font-display text-2xl font-bold">{profile.name}</h2><p className="text-sm text-ink-soft">Demo profile · stored only in this browser</p></div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2"><label className="label" htmlFor="p-name">Full name</label><input id="p-name" className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
        <div><label className="label" htmlFor="p-email">Email</label><input id="p-email" className="input" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
        <div><label className="label" htmlFor="p-phone">Phone</label><input id="p-phone" className="input" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></div>
      </div>
      <button className="btn btn-gold" type="submit">Save profile</button>
      <p className="text-xs text-ink-soft">This is not a real account. There's no password, login or server, so don't enter sensitive information.</p>
    </form>
  );
}

function AddressesTab() {
  const { profile, saveAddress, removeAddress, toast } = useStore();
  const [edit, setEdit] = useState<Address | null>(null);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!edit) return;
    if (!edit.house.trim() || !edit.street.trim() || !edit.city.trim() || !edit.state.trim()) return toast("Please fill all address fields", "error");
    if (!/^\d{6}$/.test(edit.pin)) return toast("PIN code must be 6 digits", "error");
    saveAddress(edit);
    setEdit(null);
  };
  return (
    <div>
      <div className="mb-4 flex items-center justify-between"><h2 className="font-display text-2xl font-bold">Saved addresses</h2>{!edit && <button className="btn btn-gold btn-sm" onClick={() => setEdit(blank())}><Plus size={15} /> Add address</button>}</div>
      {edit && (
        <form onSubmit={submit} className="neu-in mb-5 grid gap-3 p-5 sm:grid-cols-2">
          {([["label", "Label (Home, Office…)"], ["house", "House / flat no."], ["street", "Street"], ["city", "City"], ["state", "State"], ["pin", "PIN code"]] as const).map(([k, l]) => (
            <div key={k}><label className="label" htmlFor={"ad-" + k}>{l}</label><input id={"ad-" + k} className="input" value={edit[k]} maxLength={k === "pin" ? 6 : 80} onChange={(e) => setEdit({ ...edit, [k]: k === "pin" ? e.target.value.replace(/\D/g, "") : e.target.value })} /></div>
          ))}
          <div className="flex gap-2 sm:col-span-2"><button className="btn btn-gold btn-sm" type="submit">Save address</button><button className="btn btn-paper btn-sm" type="button" onClick={() => setEdit(null)}>Cancel</button></div>
        </form>
      )}
      {profile.addresses.length === 0 ? <EmptyState icon="🏠" title="No saved addresses" text="Add an address to speed up checkout." /> : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {profile.addresses.map((a) => (
            <li key={a.id} className="neu-sm p-4 text-sm">
              <div className="mb-1 flex items-center justify-between"><b className="font-display text-base">{a.label}</b>
                <span className="flex gap-1"><button className="btn-icon on-paper !h-8 !w-8" onClick={() => setEdit(a)} aria-label="Edit address"><Pencil size={14} /></button><button className="btn-icon on-paper !h-8 !w-8 !text-sale" onClick={() => removeAddress(a.id)} aria-label="Delete address"><Trash2 size={14} /></button></span></div>
              <p>{a.house}, {a.street}</p><p>{a.city}, {a.state} {a.pin}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function OrdersTab() {
  const { orders } = useStore();
  return (
    <div>
      <h2 className="font-display mb-4 text-2xl font-bold">Order history</h2>
      {orders.length === 0 ? <EmptyState icon="📦" title="No orders yet" text="Orders you place in this demo will be listed here."><a href="#/shop" className="btn btn-gold">Start shopping</a></EmptyState> : (
        <ul className="space-y-4">
          {orders.map((o) => (
            <li key={o.id} className="neu-sm p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div><p className="font-mono font-bold">{o.id}</p><p className="text-xs text-ink-soft">{fmtDate(o.createdAt)} · {o.items.reduce((s, i) => s + i.qty, 0)} items</p></div>
                <div className="text-right"><p className="font-bold text-walnut">{money(o.pricing.total)}</p><span className={"rounded-full px-2.5 py-0.5 text-xs font-bold " + (o.status === 5 ? "bg-success text-white" : "bg-gold/80 text-walnut")}>{ORDER_STATUSES[o.status]}</span></div>
              </div>
              <p className="mt-2 truncate text-sm text-ink-soft">{o.items.map((i) => i.title).join(" · ")}</p>
              <div className="mt-3 flex gap-2"><a className="btn btn-paper btn-sm" href={`#/order/${o.id}`}>View invoice</a><a className="btn btn-walnut btn-sm" href={`#/track?id=${o.id}`}>Track</a></div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function WishTab() {
  const { wishlist, books, moveToCart, toggleWishlist } = useStore();
  const items = wishlist.map((id) => books.find((b) => b.id === id)).filter((b): b is NonNullable<typeof b> => !!b);
  return (
    <div>
      <div className="mb-4 flex items-center justify-between"><h2 className="font-display text-2xl font-bold">Wishlist</h2><a className="text-sm font-semibold text-wood underline" href="#/wishlist">Open full page →</a></div>
      {items.length === 0 ? <EmptyState icon="💛" title="Nothing saved yet" text="Tap the heart on a book to save it."><a href="#/shop" className="btn btn-gold">Discover books</a></EmptyState> : (
        <ul className="space-y-3">
          {items.map((b) => (
            <li key={b.id} className="neu-sm flex items-center gap-3 p-3">
              <FlatCover book={b} width={44} />
              <div className="min-w-0 flex-1"><a href={`#/book/${b.id}`} className="font-display block truncate font-semibold hover:text-wood">{b.title}</a><p className="text-xs text-ink-soft">{money(salePrice(b))}</p></div>
              <button className="btn btn-gold btn-sm" disabled={b.stock <= 0} onClick={() => moveToCart(b.id)}>Move to cart</button>
              <button className="btn-icon on-paper !h-9 !w-9 !text-sale" onClick={() => toggleWishlist(b.id)} aria-label="Remove"><Trash2 size={15} /></button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function SettingsTab() {
  const { logoutDemo, resetDemo, isAdmin } = useStore();
  return (
    <div className="space-y-5">
      <h2 className="font-display text-2xl font-bold">Demo session</h2>
      <p className="text-sm leading-relaxed text-ink-soft">BOOKHAVEN has no real login. Your cart, wishlist, profile, orders, reviews and catalog edits are kept in this browser's <code>localStorage</code>. Checkout progress and admin mode live in <code>sessionStorage</code>.</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="neu-sm p-5"><LogOut className="text-wood" /><h3 className="font-display mt-2 text-lg font-bold">Logout / reset session</h3><p className="mb-3 text-sm text-ink-soft">Restores the default demo profile and clears checkout & admin session state. Your orders, cart and wishlist stay.</p><button className="btn btn-walnut btn-sm" onClick={logoutDemo}>Reset session</button></div>
        <div className="neu-sm p-5"><RotateCcw className="text-sale" /><h3 className="font-display mt-2 text-lg font-bold">Reset demo data</h3><p className="mb-3 text-sm text-ink-soft">Wipes everything (catalog edits, cart, wishlist, orders, reviews, coupons) back to factory defaults.</p><button className="btn btn-danger btn-sm" onClick={() => window.confirm("Reset all demo data?") && resetDemo()}>Reset everything</button></div>
      </div>
      <div className="neu-sm flex flex-wrap items-center justify-between gap-3 p-5"><div className="flex items-center gap-3"><ShieldCheck className="text-wood" /><div><h3 className="font-display text-lg font-bold">Demo admin dashboard</h3><p className="text-sm text-ink-soft">Manage books, offers & orders. {isAdmin ? "Admin mode is on." : "No password; it's a demo toggle."}</p></div></div><a className="btn btn-gold btn-sm" href="#/admin">Open admin</a></div>
    </div>
  );
}

export default function AccountPage({ route }: { route: Route }) {
  const { orders, wishlist } = useStore();
  const tab = TABS.find((t) => t.id === route.query.get("tab"))?.id ?? "profile";
  return (
    <div>
      <PageBanner eyebrow="Demo account" title="My Account" subtitle="A local-only demo profile. Not a real or secured account." />
      <div className="mx-auto grid max-w-[1100px] gap-8 px-5 py-10 md:grid-cols-[230px_1fr]">
        <nav className="paper flex gap-1 overflow-x-auto rounded-3xl p-2 md:flex-col md:self-start" aria-label="Account sections">
          {TABS.map((t) => (
            <a key={t.id} href={`#/account?tab=${t.id}`} className={"flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-2xl px-4 py-2.5 text-sm font-semibold transition " + (tab === t.id ? "wood text-[#f6e2a8]" : "hover:bg-parchment-2/60")}>
              <t.icon size={17} />{t.label}
              {t.id === "orders" && orders.length > 0 && <span className="ml-auto rounded-full bg-gold px-1.5 text-[11px] text-walnut">{orders.length}</span>}
              {t.id === "wishlist" && wishlist.length > 0 && <span className="ml-auto rounded-full bg-gold px-1.5 text-[11px] text-walnut">{wishlist.length}</span>}
            </a>
          ))}
        </nav>
        <div className="paper rounded-3xl p-5 sm:p-8">
          {tab === "profile" && <ProfileTab />}
          {tab === "addresses" && <AddressesTab />}
          {tab === "orders" && <OrdersTab />}
          {tab === "wishlist" && <WishTab />}
          {tab === "settings" && <SettingsTab />}
        </div>
      </div>
    </div>
  );
}
