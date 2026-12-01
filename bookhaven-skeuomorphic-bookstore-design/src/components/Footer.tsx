import { useStore } from "../store/StoreContext";
import { Logo } from "./Logo";
import { shopUrl } from "../lib/router";

export function Footer() {
  const { categories, resetDemo } = useStore();
  return (
    <footer className="leather relative mt-20 text-[#e8d6aa]">
      <div className="plank absolute inset-x-0 -top-3 rounded-none" />
      <div className="mx-auto grid max-w-[1320px] gap-10 px-5 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#cdb98a]">A cosy corner of the internet for readers. Browse, flip, and bring your favourite stories home.</p>
          <p className="mt-4 inline-block rounded-lg border border-gold/40 bg-black/20 px-3 py-2 text-xs text-[#e6c778]">Demo project · All data lives in your browser (localStorage). No real orders, payments or accounts.</p>
        </div>
        <div>
          <h4 className="font-display mb-3 text-lg font-semibold text-gold">Explore</h4>
          <ul className="space-y-2 text-sm">
            {[["Shop all books", "/shop"], ["Bestsellers", "/shop?collection=bestsellers"], ["New arrivals", "/shop?collection=new"], ["Trending this week", "/shop?collection=trending"], ["Special offers", "/offers"], ["About BOOKHAVEN", "/about"]].map(([l, t]) => (
              <li key={t}><a className="hover:text-gold" href={"#" + t}>{l}</a></li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="font-display mb-3 text-lg font-semibold text-gold">Categories</h4>
          <ul className="grid grid-cols-1 gap-2 text-sm">
            {categories.slice(0, 7).map((c) => <li key={c.name}><a className="hover:text-gold" href={"#" + shopUrl({ cat: c.name })}>{c.name}</a></li>)}
            <li><a className="font-semibold text-gold hover:underline" href="#/categories">All categories →</a></li>
          </ul>
        </div>
        <div>
          <h4 className="font-display mb-3 text-lg font-semibold text-gold">My Account & Demo Tools</h4>
          <ul className="space-y-2 text-sm">
            <li><a className="hover:text-gold" href="#/account">Demo profile</a></li>
            <li><a className="hover:text-gold" href="#/account?tab=orders">Order history</a></li>
            <li><a className="hover:text-gold" href="#/track">Track an order</a></li>
            <li><a className="hover:text-gold" href="#/wishlist">Wishlist</a></li>
            <li><a className="hover:text-gold" href="#/admin">Demo admin dashboard</a></li>
            <li><button className="text-left text-sale-light hover:underline" style={{ color: "#f0907f" }} onClick={() => { if (window.confirm("Reset all demo data to factory defaults?")) resetDemo(); }}>Reset demo data</button></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-gold/20 py-4 text-center text-xs text-[#a58f63]">© {new Date().getFullYear()} BOOKHAVEN · Your World of Stories. · Cover images courtesy of Open Library, with generated fallbacks.</div>
    </footer>
  );
}
