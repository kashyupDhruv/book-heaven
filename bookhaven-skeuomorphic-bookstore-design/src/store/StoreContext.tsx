import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import type {
  Address, Book, CartItem, Category, Coupon, DeliveryMethod, Order, PaymentMethod, Profile, Review,
} from "../types";
import { buildSeedBooks, CATEGORIES, DEFAULT_COUPONS } from "../data/books";
import { seedReviews } from "../data/reviews";
import { KEYS, load, resetAllData, save, SESSION_KEYS, sessionLoad, sessionRemove, sessionSave } from "../lib/storage";
import { computePricing, validateCoupon } from "../lib/pricing";
import type { Line } from "../lib/pricing";
import { OFFER_MIN_DISCOUNT, salePrice, uid } from "../lib/format";

export interface Toast { id: number; msg: string; kind: "success" | "error" | "info" }

export interface PlaceOrderInput {
  customer: Order["customer"];
  address: Order["address"];
  delivery: DeliveryMethod;
  payment: PaymentMethod;
  paymentStatus: string;
}

const defaultProfile = (): Profile => ({
  name: "Demo Reader",
  email: "demo.reader@example.com",
  phone: "9876543210",
  addresses: [{ id: "addr-demo", label: "Home", house: "42", street: "Library Lane, Indiranagar", city: "Bengaluru", state: "Karnataka", pin: "560038" }],
});

const isBookList = (v: unknown) =>
  Array.isArray(v) && v.length > 0 && v.every((b) => b && typeof b === "object" && typeof (b as Book).id === "string" && typeof (b as Book).title === "string" && typeof (b as Book).price === "number");
const isProfile = (v: unknown) => !!v && typeof v === "object" && typeof (v as Profile).name === "string" && Array.isArray((v as Profile).addresses);

function useStoreImpl() {
  const [books, setBooks] = useState<Book[]>(() => load<Book[]>(KEYS.books, buildSeedBooks(), isBookList));
  const [categories, setCategories] = useState<Category[]>(() => load<Category[]>(KEYS.categories, CATEGORIES, (v) => Array.isArray(v) && v.length > 0));
  const [cart, setCart] = useState<CartItem[]>(() => load<CartItem[]>(KEYS.cart, []).filter((c) => c && typeof c.id === "string" && c.qty > 0));
  const [wishlist, setWishlist] = useState<string[]>(() => load<string[]>(KEYS.wishlist, []).filter((x) => typeof x === "string"));
  const [coupons, setCoupons] = useState<Coupon[]>(() => load<Coupon[]>(KEYS.coupons, DEFAULT_COUPONS, (v) => Array.isArray(v)));
  const [appliedCode, setAppliedCode] = useState<string | null>(() => load<string | null>(KEYS.coupon, null));
  const [usedCoupons, setUsedCoupons] = useState<string[]>(() => load<string[]>(KEYS.usedCoupons, []));
  const [profile, setProfile] = useState<Profile>(() => load<Profile>(KEYS.profile, defaultProfile(), isProfile));
  const [reviews, setReviews] = useState<Review[]>(() => load<Review[]>(KEYS.reviews, []));
  const [orders, setOrders] = useState<Order[]>(() => load<Order[]>(KEYS.orders, []).filter((o) => o && Array.isArray(o.items) && o.pricing));
  const [isAdmin, setIsAdminState] = useState<boolean>(() => sessionLoad<boolean>(SESSION_KEYS.admin, false));

  // UI state
  const [cartOpen, setCartOpen] = useState(false);
  const [quickViewId, setQuickViewId] = useState<string | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [cartBump, setCartBump] = useState(0);
  const [wishBump, setWishBump] = useState(0);

  useEffect(() => save(KEYS.books, books), [books]);
  useEffect(() => save(KEYS.categories, categories), [categories]);
  useEffect(() => save(KEYS.cart, cart), [cart]);
  useEffect(() => save(KEYS.wishlist, wishlist), [wishlist]);
  useEffect(() => save(KEYS.coupons, coupons), [coupons]);
  useEffect(() => save(KEYS.coupon, appliedCode), [appliedCode]);
  useEffect(() => save(KEYS.usedCoupons, usedCoupons), [usedCoupons]);
  useEffect(() => save(KEYS.profile, profile), [profile]);
  useEffect(() => save(KEYS.reviews, reviews), [reviews]);
  useEffect(() => save(KEYS.orders, orders), [orders]);

  const toast = useCallback((msg: string, kind: Toast["kind"] = "success") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t.slice(-3), { id, msg, kind }]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3000);
  }, []);

  const bookById = useCallback((id: string) => books.find((b) => b.id === id), [books]);

  // ---- derived ----
  const lines: Line[] = useMemo(
    () => cart.map((c) => ({ book: books.find((b) => b.id === c.id) as Book, qty: c.qty, format: c.format })).filter((l) => !!l.book),
    [cart, books]
  );
  const couponObj = useMemo(() => coupons.find((c) => c.code === appliedCode && c.active) ?? null, [coupons, appliedCode]);
  const pricing = useCallback((delivery: DeliveryMethod = "standard") => computePricing(lines, couponObj, delivery), [lines, couponObj]);
  const cartCount = lines.reduce((s, l) => s + l.qty, 0);

  const collections = useMemo(() => {
    const byPop = [...books].sort((a, b) => b.popularity - a.popularity);
    const newest = [...books].sort((a, b) => b.addedAt - a.addedAt).slice(0, 12);
    return {
      bestsellers: byPop.filter((b) => b.bestseller),
      newArrivals: newest,
      trending: byPop.filter((b) => b.trending),
      editor: byPop.filter((b) => b.editorPick),
      offers: books.filter((b) => b.discount >= OFFER_MIN_DISCOUNT).sort((a, b) => b.discount - a.discount),
      newIds: new Set(newest.slice(0, 8).map((b) => b.id)),
    };
  }, [books]);

  const ratingOf = useCallback(
    (book: Book) => {
      const mine = reviews.filter((r) => r.bookId === book.id);
      const count = book.ratingCount + mine.length;
      const sum = book.rating * book.ratingCount + mine.reduce((s, r) => s + r.rating, 0);
      return { avg: count ? sum / count : 0, count };
    },
    [reviews]
  );
  const reviewsFor = useCallback(
    (book: Book) => [...reviews.filter((r) => r.bookId === book.id).sort((a, b) => b.date.localeCompare(a.date)), ...seedReviews(book)],
    [reviews]
  );

  // ---- cart ----
  const addToCart = useCallback(
    (id: string, qty = 1, format?: string) => {
      const book = books.find((b) => b.id === id);
      if (!book) return false;
      if (book.stock <= 0) { toast(`"${book.title}" is out of stock`, "error"); return false; }
      const existing = cart.find((c) => c.id === id);
      const wanted = (existing?.qty ?? 0) + qty;
      const finalQty = Math.min(wanted, book.stock);
      if (wanted > book.stock) toast(`Only ${book.stock} copies of "${book.title}" in stock`, "info");
      else toast(`Added "${book.title}" to your cart`);
      setCart((c) =>
        existing
          ? c.map((x) => (x.id === id ? { ...x, qty: finalQty, format: format ?? x.format } : x))
          : [...c, { id, qty: finalQty, format: format ?? book.formats[0] }]
      );
      setCartBump((n) => n + 1);
      return true;
    },
    [books, cart, toast]
  );
  const removeFromCart = useCallback((id: string) => setCart((c) => c.filter((x) => x.id !== id)), []);
  const setQty = useCallback(
    (id: string, qty: number) => {
      const book = books.find((b) => b.id === id);
      if (!book) return;
      if (qty <= 0) { setCart((c) => c.filter((x) => x.id !== id)); return; }
      if (qty > book.stock) { toast(`Only ${book.stock} in stock`, "info"); qty = book.stock; }
      setCart((c) => c.map((x) => (x.id === id ? { ...x, qty } : x)));
    },
    [books, toast]
  );
  const clearCart = useCallback(() => { setCart([]); setAppliedCode(null); }, []);

  // ---- coupons ----
  const applyCoupon = useCallback(
    (code: string): { ok: boolean; message: string } => {
      const c = code.trim().toUpperCase();
      if (appliedCode && appliedCode.toUpperCase() === c) return { ok: false, message: `${appliedCode} is already applied to this cart.` };
      if (appliedCode && couponObj) return { ok: false, message: `${appliedCode} is already applied. Remove it first to use another coupon.` };
      const saleTotal = lines.reduce((s, l) => s + salePrice(l.book) * l.qty, 0);
      const res = validateCoupon(c, coupons, saleTotal, usedCoupons, orders.length);
      if (!res.ok) return res;
      setAppliedCode(res.coupon.code);
      return { ok: true, message: `${res.coupon.code} applied: ${res.coupon.description}` };
    },
    [appliedCode, couponObj, lines, coupons, usedCoupons, orders.length]
  );
  const removeCoupon = useCallback(() => setAppliedCode(null), []);

  // ---- wishlist ----
  const toggleWishlist = useCallback(
    (id: string) => {
      const book = books.find((b) => b.id === id);
      if (wishlist.includes(id)) {
        toast(`Removed "${book?.title}" from wishlist`, "info");
        setWishlist((w) => w.filter((x) => x !== id));
      } else {
        toast(`Saved "${book?.title}" to wishlist`);
        setWishlist((w) => [...w, id]);
      }
      setWishBump((n) => n + 1);
    },
    [books, wishlist, toast]
  );
  const moveToCart = useCallback(
    (id: string) => { if (addToCart(id, 1)) setWishlist((w) => w.filter((x) => x !== id)); },
    [addToCart]
  );

  // ---- reviews ----
  const addReview = useCallback(
    (bookId: string, name: string, rating: number, text: string) => {
      setReviews((r) => [{ id: uid("rv-"), bookId, name, rating, text, date: new Date().toISOString(), demo: false }, ...r]);
      toast("Thanks! Your review was saved in this browser.");
    },
    [toast]
  );

  // ---- orders ----
  const placeOrder = useCallback(
    (input: PlaceOrderInput): Order => {
      const p = computePricing(lines, couponObj, input.delivery);
      const now = new Date();
      const ymd = now.toISOString().slice(0, 10).replace(/-/g, "");
      let id = "";
      do { id = `BH-${ymd}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`; } while (orders.some((o) => o.id === id));
      const order: Order = {
        id, createdAt: now.toISOString(), ...input,
        items: lines.map((l) => ({
          id: l.book.id, title: l.book.title, author: l.book.author, qty: l.qty,
          price: salePrice(l.book), mrp: l.book.price, format: l.format, color: l.book.color, cover: l.book.cover,
        })),
        pricing: p, coupon: p.couponDiscount > 0 && couponObj ? couponObj.code : null,
        status: 0, history: [now.toISOString(), null, null, null, null, null],
      };
      setOrders((o) => [order, ...o]);
      setBooks((bs) => bs.map((b) => { const l = lines.find((x) => x.book.id === b.id); return l ? { ...b, stock: Math.max(0, b.stock - l.qty) } : b; }));
      if (order.coupon && couponObj?.oncePerCustomer) setUsedCoupons((u) => [...u, order.coupon as string]);
      setCart([]);
      setAppliedCode(null);
      sessionRemove(SESSION_KEYS.checkout);
      return order;
    },
    [lines, couponObj, orders]
  );
  const updateOrderStatus = useCallback((id: string, status: number) => {
    const now = new Date().toISOString();
    setOrders((os) => os.map((o) => o.id !== id ? o : {
      ...o, status,
      history: o.history.map((h, i) => (i <= status ? h ?? now : null)),
    }));
  }, []);

  // ---- profile ----
  const saveProfile = useCallback((p: Partial<Profile>) => { setProfile((x) => ({ ...x, ...p })); toast("Demo profile updated"); }, [toast]);
  const saveAddress = useCallback((a: Address) => {
    setProfile((p) => ({ ...p, addresses: p.addresses.some((x) => x.id === a.id) ? p.addresses.map((x) => (x.id === a.id ? a : x)) : [...p.addresses, a] }));
    toast("Address saved");
  }, [toast]);
  const removeAddress = useCallback((id: string) => { setProfile((p) => ({ ...p, addresses: p.addresses.filter((a) => a.id !== id) })); toast("Address removed", "info"); }, [toast]);

  // ---- admin ----
  const setAdmin = useCallback((v: boolean) => { setIsAdminState(v); sessionSave(SESSION_KEYS.admin, v); }, []);
  const saveBook = useCallback((b: Book) => {
    setBooks((bs) => (bs.some((x) => x.id === b.id) ? bs.map((x) => (x.id === b.id ? b : x)) : [b, ...bs]));
    toast(`Saved "${b.title}"`);
  }, [toast]);
  const deleteBook = useCallback((id: string) => {
    setBooks((bs) => bs.filter((b) => b.id !== id));
    setCart((c) => c.filter((x) => x.id !== id));
    setWishlist((w) => w.filter((x) => x !== id));
    toast("Book deleted", "info");
  }, [toast]);
  const addCategory = useCallback((c: Category): string | null => {
    if (!c.name.trim()) return "Name is required";
    if (categories.some((x) => x.name.toLowerCase() === c.name.trim().toLowerCase())) return "Category already exists";
    setCategories((cs) => [...cs, { ...c, name: c.name.trim() }]);
    return null;
  }, [categories]);
  const renameCategory = useCallback((oldName: string, c: Category): string | null => {
    const name = c.name.trim();
    if (!name) return "Name is required";
    if (name.toLowerCase() !== oldName.toLowerCase() && categories.some((x) => x.name.toLowerCase() === name.toLowerCase())) return "Category already exists";
    setCategories((cs) => cs.map((x) => (x.name === oldName ? { ...c, name } : x)));
    setBooks((bs) => bs.map((b) => (b.category === oldName ? { ...b, category: name } : b)));
    return null;
  }, [categories]);
  const deleteCategory = useCallback((name: string): string | null => {
    if (books.some((b) => b.category === name)) return "Move or delete this category's books first.";
    setCategories((cs) => cs.filter((x) => x.name !== name));
    return null;
  }, [books]);
  const setCategoryDiscount = useCallback((cat: string, pct: number) => {
    setBooks((bs) => bs.map((b) => (b.category === cat ? { ...b, discount: pct } : b)));
    toast(`${pct}% discount applied to ${cat}`);
  }, [toast]);
  const saveCoupon = useCallback((c: Coupon) => {
    setCoupons((cs) => (cs.some((x) => x.code === c.code) ? cs.map((x) => (x.code === c.code ? c : x)) : [...cs, c]));
  }, []);
  const deleteCoupon = useCallback((code: string) => {
    setCoupons((cs) => cs.filter((c) => c.code !== code));
    setAppliedCode((a) => (a === code ? null : a));
  }, []);

  const addSampleOrders = useCallback(() => {
    const pool = books.filter((b) => b.stock > 0);
    if (pool.length < 4) return;
    const names = [["Aarav Mehta", "aarav@example.com"], ["Priya Sharma", "priya@example.com"], ["Rohan Kapoor", "rohan@example.com"], ["Ananya Rao", "ananya@example.com"], ["Kabir Das", "kabir@example.com"]];
    const samples: Order[] = names.map(([name, email], i) => {
      const picks = [pool[(i * 7) % pool.length], pool[(i * 11 + 3) % pool.length]].filter((b, k, a) => a.indexOf(b) === k);
      const items = picks.map((b, k) => ({ id: b.id, title: b.title, author: b.author, qty: 1 + ((i + k) % 2), price: salePrice(b), mrp: b.price, format: b.formats[0], color: b.color, cover: b.cover }));
      const saleTotal = items.reduce((s, x) => s + x.price * x.qty, 0);
      const mrpTotal = items.reduce((s, x) => s + x.mrp * x.qty, 0);
      const shipping = saleTotal >= 499 ? 0 : 49;
      const created = new Date(Date.now() - (i + 1) * 86400000 * 1.3);
      const status = [5, 3, 2, 1, 0][i];
      return {
        id: `BH-${created.toISOString().slice(0, 10).replace(/-/g, "")}-S${i}${Math.random().toString(36).slice(2, 4).toUpperCase()}`,
        createdAt: created.toISOString(),
        customer: { name, email, phone: "98765432" + (10 + i) },
        address: { house: String(10 + i * 3), street: "Park Street", city: ["Mumbai", "Delhi", "Pune", "Chennai", "Kolkata"][i], state: ["Maharashtra", "Delhi", "Maharashtra", "Tamil Nadu", "West Bengal"][i], pin: "40000" + i },
        delivery: i % 2 ? "express" : "standard", payment: (["cod", "upi", "card", "cod", "upi"] as const)[i],
        paymentStatus: "Sample demo order", items,
        pricing: { mrpTotal, saleTotal, savings: mrpTotal - saleTotal, couponDiscount: 0, shipping, total: saleTotal + shipping },
        coupon: null, status,
        history: Array.from({ length: 6 }, (_, s) => (s <= status ? new Date(created.getTime() + s * 3600000 * 9).toISOString() : null)),
      } as Order;
    });
    setOrders((o) => [...samples, ...o]);
    toast("Added 5 sample demo orders", "success");
  }, [books, toast]);

  // ---- session ----
  const resetDemo = useCallback(() => {
    resetAllData();
    setBooks(buildSeedBooks()); setCategories(CATEGORIES); setCart([]); setWishlist([]);
    setCoupons(DEFAULT_COUPONS); setAppliedCode(null); setUsedCoupons([]); setProfile(defaultProfile());
    setReviews([]); setOrders([]); setIsAdminState(false);
    toast("Demo data reset to factory defaults", "info");
  }, [toast]);
  const logoutDemo = useCallback(() => {
    setProfile(defaultProfile()); setAdmin(false); sessionRemove(SESSION_KEYS.checkout);
    toast("Demo session reset. Profile restored to defaults.", "info");
  }, [setAdmin, toast]);

  return {
    books, categories, cart, wishlist, coupons, appliedCode, couponObj, usedCoupons, profile, reviews, orders, isAdmin,
    lines, cartCount, collections, pricing,
    cartOpen, setCartOpen, quickViewId, setQuickViewId, toasts, toast, cartBump, wishBump,
    bookById, ratingOf, reviewsFor,
    addToCart, removeFromCart, setQty, clearCart, applyCoupon, removeCoupon,
    toggleWishlist, moveToCart, addReview, placeOrder, updateOrderStatus,
    saveProfile, saveAddress, removeAddress,
    setAdmin, saveBook, deleteBook, addCategory, renameCategory, deleteCategory, setCategoryDiscount, saveCoupon, deleteCoupon,
    resetDemo, logoutDemo, addSampleOrders,
  };
}

export type Store = ReturnType<typeof useStoreImpl>;
const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const store = useStoreImpl();
  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error("useStore must be used inside StoreProvider");
  return s;
}
