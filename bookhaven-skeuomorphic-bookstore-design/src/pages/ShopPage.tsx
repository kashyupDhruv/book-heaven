import { useEffect, useMemo, useState } from "react";
import { SlidersHorizontal, X, SearchX } from "lucide-react";
import { PageBanner, EmptyState } from "../components/Section";
import { BookCard } from "../components/BookCard";
import { CategoryIcon } from "../components/icons";
import { useStore } from "../store/StoreContext";
import { matchesQuery } from "../lib/search";
import { navigate, shopUrl } from "../lib/router";
import type { Route } from "../lib/router";
import { salePrice } from "../lib/format";

const COLLECTIONS: Record<string, { title: string; sub: string }> = {
  bestsellers: { title: "Bestselling Books", sub: "The titles everyone is talking about." },
  new: { title: "New Arrivals", sub: "Just landed and waiting to be opened." },
  trending: { title: "Trending This Week", sub: "What readers are adding to their carts." },
  editor: { title: "Editor's Picks", sub: "Our booksellers' personal favourites." },
  offers: { title: "Special Offers", sub: "Big savings on great reads." },
};

const SORTS = [
  ["relevance", "Relevance"], ["popular", "Most Popular"], ["price-asc", "Price: Low to High"], ["price-desc", "Price: High to Low"], ["rating", "Highest Rated"], ["newest", "Newest Arrivals"],
] as const;
type Sort = (typeof SORTS)[number][0];

export default function ShopPage({ route }: { route: Route }) {
  const { books, categories, collections, ratingOf } = useStore();
  const q = route.query.get("q") ?? "";
  const cat = route.query.get("cat") ?? "";
  const collection = route.query.get("collection") ?? "";

  const [minP, setMinP] = useState("");
  const [maxP, setMaxP] = useState("");
  const [minRating, setMinRating] = useState(0);
  const [minDisc, setMinDisc] = useState(0);
  const [inStock, setInStock] = useState(false);
  const [sort, setSort] = useState<Sort>("popular");
  const [open, setOpen] = useState(false);
  const [visible, setVisible] = useState(12);

  const setParam = (patch: { q?: string; cat?: string; collection?: string }) =>
    navigate(shopUrl({ q, cat, collection, ...patch }));

  useEffect(() => { setSort(q ? "relevance" : "popular"); }, [q]);
  useEffect(() => { setVisible(12); }, [q, cat, collection, minP, maxP, minRating, minDisc, inStock, sort]);

  const base = useMemo(() => {
    switch (collection) {
      case "bestsellers": return collections.bestsellers;
      case "new": return collections.newArrivals;
      case "trending": return collections.trending;
      case "editor": return collections.editor;
      case "offers": return collections.offers;
      default: return books;
    }
  }, [collection, collections, books]);

  const counts = useMemo(() => {
    const m: Record<string, number> = {};
    base.filter((b) => matchesQuery(b, q)).forEach((b) => { m[b.category] = (m[b.category] || 0) + 1; });
    return m;
  }, [base, q]);

  const results = useMemo(() => {
    const lo = minP === "" ? 0 : Number(minP);
    const hi = maxP === "" ? Infinity : Number(maxP);
    let list = base.filter((b) => {
      if (q && !matchesQuery(b, q)) return false;
      if (cat && b.category !== cat) return false;
      const sp = salePrice(b);
      if (sp < lo || sp > hi) return false;
      if (minRating && ratingOf(b).avg < minRating) return false;
      if (minDisc && b.discount < minDisc) return false;
      if (inStock && b.stock <= 0) return false;
      return true;
    });
    list = [...list];
    switch (sort) {
      case "price-asc": list.sort((a, b) => salePrice(a) - salePrice(b)); break;
      case "price-desc": list.sort((a, b) => salePrice(b) - salePrice(a)); break;
      case "popular": list.sort((a, b) => b.popularity - a.popularity); break;
      case "rating": list.sort((a, b) => ratingOf(b).avg - ratingOf(a).avg); break;
      case "newest": list.sort((a, b) => b.addedAt - a.addedAt); break;
      default: {
        // relevance: title matches first
        const s = q.toLowerCase();
        list.sort((a, b) => Number(b.title.toLowerCase().includes(s)) - Number(a.title.toLowerCase().includes(s)) || b.popularity - a.popularity);
      }
    }
    return list;
  }, [base, q, cat, minP, maxP, minRating, minDisc, inStock, sort, ratingOf]);

  const activeCount = [cat, minP, maxP, minRating, minDisc, inStock, collection].filter(Boolean).length;
  const clearAll = () => {
    setMinP(""); setMaxP(""); setMinRating(0); setMinDisc(0); setInStock(false);
    navigate(shopUrl({ q }));
  };

  const heading = q ? `Results for “${q}”` : cat || (collection && COLLECTIONS[collection]?.title) || "Shop All Books";
  const sub = !q && !cat && collection ? COLLECTIONS[collection]?.sub : categories.find((c) => c.name === cat)?.blurb ?? "Browse, filter and sort the entire BOOKHAVEN library.";

  const presets: [string, string, string][] = [["Under ₹300", "", "300"], ["₹300 – ₹600", "300", "600"], ["₹600 – ₹1,500", "600", "1500"], ["₹1,500+", "1500", ""]];

  const Filters = (
    <div className="space-y-6">
      <div>
        <h3 className="label">Collection</h3>
        <div className="flex flex-wrap gap-1.5">
          <button className={"chip " + (!collection ? "on" : "")} onClick={() => setParam({ collection: "" })}>All</button>
          {Object.entries(COLLECTIONS).map(([k, v]) => (
            <button key={k} className={"chip " + (collection === k ? "on" : "")} onClick={() => setParam({ collection: k })}>{v.title.replace(" Books", "")}</button>
          ))}
        </div>
      </div>
      <div>
        <h3 className="label">Category</h3>
        <ul className="space-y-1">
          <li><button onClick={() => setParam({ cat: "" })} className={"flex w-full items-center justify-between rounded-lg px-3 py-1.5 text-sm " + (!cat ? "neu-in font-bold" : "hover:bg-parchment-2/60")}><span>All categories</span></button></li>
          {categories.map((c) => (
            <li key={c.name}>
              <button onClick={() => setParam({ cat: c.name })} className={"flex w-full items-center justify-between gap-2 rounded-lg px-3 py-1.5 text-left text-sm " + (cat === c.name ? "neu-in font-bold" : "hover:bg-parchment-2/60")}>
                <span className="flex items-center gap-2"><CategoryIcon name={c.icon} size={14} className="text-wood" />{c.name}</span>
                <span className="text-xs text-ink-soft">{counts[c.name] || 0}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <h3 className="label">Price range (₹)</h3>
        <div className="flex items-center gap-2">
          <input className="input !py-2" inputMode="numeric" placeholder="Min" aria-label="Minimum price" value={minP} onChange={(e) => setMinP(e.target.value.replace(/\D/g, ""))} />
          <span className="text-ink-soft">–</span>
          <input className="input !py-2" inputMode="numeric" placeholder="Max" aria-label="Maximum price" value={maxP} onChange={(e) => setMaxP(e.target.value.replace(/\D/g, ""))} />
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {presets.map(([l, a, b]) => <button key={l} className={"chip " + (minP === a && maxP === b ? "on" : "")} onClick={() => { setMinP(a); setMaxP(b); }}>{l}</button>)}
        </div>
      </div>
      <div>
        <h3 className="label">Minimum rating</h3>
        <div className="flex flex-wrap gap-1.5">
          {[[0, "Any"], [3, "3★ & up"], [4, "4★ & up"], [4.5, "4.5★ & up"]].map(([v, l]) => <button key={String(v)} className={"chip " + (minRating === v ? "on" : "")} onClick={() => setMinRating(v as number)}>{l}</button>)}
        </div>
      </div>
      <div>
        <h3 className="label">Discount</h3>
        <div className="flex flex-wrap gap-1.5">
          {[[0, "Any"], [10, "10%+"], [20, "20%+"], [30, "30%+"]].map(([v, l]) => <button key={String(v)} className={"chip " + (minDisc === v ? "on" : "")} onClick={() => setMinDisc(v as number)}>{l}</button>)}
        </div>
      </div>
      <div>
        <h3 className="label">Availability</h3>
        <label className="flex cursor-pointer items-center gap-3 text-sm">
          <input type="checkbox" className="peer sr-only" checked={inStock} onChange={(e) => setInStock(e.target.checked)} />
          <span className="neu-in relative h-7 w-12 rounded-full transition peer-checked:bg-success/30 peer-focus-visible:ring-2 peer-focus-visible:ring-gold after:absolute after:left-1 after:top-1 after:h-5 after:w-5 after:rounded-full after:bg-wood after:shadow after:transition-all peer-checked:after:left-6 peer-checked:after:bg-success" />
          In stock only
        </label>
      </div>
      <button className="btn btn-paper btn-sm w-full" onClick={clearAll} disabled={!activeCount && !q}><X size={14} /> Clear all filters</button>
    </div>
  );

  return (
    <div>
      <PageBanner eyebrow={q ? "Search" : cat ? "Category" : "The Library"} title={heading} subtitle={sub} />
      <div className="mx-auto grid max-w-[1320px] gap-8 px-5 py-8 lg:grid-cols-[270px_1fr]">
        <aside className="hidden lg:block">
          <div className="paper sticky top-36 max-h-[calc(100vh-10rem)] overflow-y-auto rounded-3xl p-5">
            <h2 className="font-display mb-4 flex items-center gap-2 text-xl font-bold"><SlidersHorizontal size={18} /> Filters</h2>
            {Filters}
          </div>
        </aside>

        <div>
          <div className="paper mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3">
            <p className="text-sm"><b>{results.length}</b> {results.length === 1 ? "book" : "books"} found{activeCount > 0 && <span className="text-ink-soft"> · {activeCount} filter{activeCount > 1 ? "s" : ""} on</span>}</p>
            <div className="flex items-center gap-2">
              <button className="btn btn-paper btn-sm lg:hidden" onClick={() => setOpen((o) => !o)} aria-expanded={open}><SlidersHorizontal size={15} /> Filters{activeCount ? ` (${activeCount})` : ""}</button>
              <label className="flex items-center gap-2 text-sm">
                <span className="hidden text-ink-soft sm:inline">Sort by</span>
                <select className="input !w-auto !py-2 !pr-8 text-sm" value={sort} onChange={(e) => setSort(e.target.value as Sort)} aria-label="Sort books">
                  {SORTS.filter(([k]) => k !== "relevance" || q).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                </select>
              </label>
            </div>
          </div>
          {open && <div className="paper mb-5 rounded-3xl p-5 lg:hidden">{Filters}</div>}

          {(cat || collection || q) && (
            <div className="mb-4 flex flex-wrap gap-2">
              {q && <button className="chip on" onClick={() => setParam({ q: "" })}>“{q}” <X size={12} /></button>}
              {cat && <button className="chip on" onClick={() => setParam({ cat: "" })}>{cat} <X size={12} /></button>}
              {collection && <button className="chip on" onClick={() => setParam({ collection: "" })}>{COLLECTIONS[collection]?.title ?? collection} <X size={12} /></button>}
            </div>
          )}

          {results.length === 0 ? (
            <EmptyState icon="🔍" title="No books found" text="We couldn't find any books matching your search and filters. Try a different keyword or loosen the filters.">
              <button className="btn btn-gold" onClick={() => { clearAll(); setParam({ q: "", cat: "", collection: "" }); }}><SearchX size={17} /> Clear filters</button>
              <a className="btn btn-paper" href="#/categories">Browse categories</a>
            </EmptyState>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
                {results.slice(0, visible).map((b, i) => <BookCard key={b.id} book={b} index={i} />)}
              </div>
              {visible < results.length && (
                <div className="mt-10 text-center">
                  <button className="btn btn-walnut" onClick={() => setVisible((v) => v + 12)}>Load more books ({results.length - visible} left)</button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
