import type { Book } from "../types";

export const money = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");

export const salePrice = (b: Pick<Book, "price" | "discount">) => Math.round(b.price * (1 - b.discount / 100));

export function hashStr(s: string) {
  let h = 7;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

export const COVER_COLORS = [
  "#7a1f2b", "#1f4e5f", "#2f5d3a", "#4a2c6b", "#a85a1a", "#23395d",
  "#8a3b12", "#2b2b3d", "#5b3a29", "#0f5c5a", "#a23b5a", "#4d5a1f",
];
export const colorFor = (s: string) => COVER_COLORS[hashStr(s) % COVER_COLORS.length];

export const uid = (prefix: string) => prefix + Date.now().toString(36).slice(-4) + Math.random().toString(36).slice(2, 6);

export function fmtMonth(ym: string) {
  const [y, m] = ym.split("-").map(Number);
  if (!y) return ym;
  const names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return (m ? names[m - 1] + " " : "") + y;
}

export function fmtDateTime(iso: string | null | undefined) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}
export function fmtDate(iso: string | null | undefined) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

export const normIsbn = (s: string) => s.replace(/[^0-9Xx]/g, "").toLowerCase();

export const OFFER_MIN_DISCOUNT = 30;
export const FREE_SHIP_ABOVE = 499;
export const STANDARD_FEE = 49;
export const EXPRESS_FEE = 99;
