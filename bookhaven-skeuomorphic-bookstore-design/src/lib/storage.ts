// Safe localStorage / sessionStorage helpers. Frontend-only demo: no backend, no database.
const PREFIX = "bookhaven:v1:";

export const KEYS = {
  books: "books",
  categories: "categories",
  cart: "cart",
  wishlist: "wishlist",
  coupon: "appliedCoupon",
  coupons: "coupons",
  usedCoupons: "usedCoupons",
  profile: "profile",
  reviews: "reviews",
  orders: "orders",
} as const;

export const SESSION_KEYS = {
  admin: "admin",
  splash: "splashSeen",
  checkout: "checkoutDraft",
} as const;

function read(store: Storage | undefined, key: string): unknown {
  try {
    if (!store) return undefined;
    const raw = store.getItem(PREFIX + key);
    if (raw === null) return undefined;
    return JSON.parse(raw);
  } catch {
    return undefined; // corrupted JSON or storage blocked
  }
}

function write(store: Storage | undefined, key: string, value: unknown) {
  try {
    store?.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    /* storage full or blocked – ignore gracefully */
  }
}

const ls = (): Storage | undefined => {
  try { return window.localStorage; } catch { return undefined; }
};
const ss = (): Storage | undefined => {
  try { return window.sessionStorage; } catch { return undefined; }
};

export function load<T>(key: string, fallback: T, validate?: (v: unknown) => boolean): T {
  const v = read(ls(), key);
  if (v === undefined || v === null) return fallback;
  if (Array.isArray(fallback) && !Array.isArray(v)) return fallback;
  if (validate && !validate(v)) return fallback;
  return v as T;
}
export const save = (key: string, value: unknown) => write(ls(), key, value);

export function sessionLoad<T>(key: string, fallback: T): T {
  const v = read(ss(), key);
  return v === undefined || v === null ? fallback : (v as T);
}
export const sessionSave = (key: string, value: unknown) => write(ss(), key, value);
export function sessionRemove(key: string) {
  try { ss()?.removeItem(PREFIX + key); } catch { /* ignore */ }
}

export function resetAllData() {
  for (const store of [ls(), ss()]) {
    try {
      if (!store) continue;
      Object.keys(store)
        .filter((k) => k.startsWith(PREFIX))
        .forEach((k) => store.removeItem(k));
    } catch { /* ignore */ }
  }
}
