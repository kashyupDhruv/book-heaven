import type { Book, Coupon, DeliveryMethod, Pricing } from "../types";
import { EXPRESS_FEE, FREE_SHIP_ABOVE, STANDARD_FEE, salePrice } from "./format";

export interface Line {
  book: Book;
  qty: number;
  format?: string;
}

export function validateCoupon(
  code: string,
  coupons: Coupon[],
  saleTotal: number,
  usedCoupons: string[],
  orderCount: number
): { ok: true; coupon: Coupon } | { ok: false; message: string } {
  const c = coupons.find((x) => x.code.toUpperCase() === code.trim().toUpperCase());
  if (!code.trim()) return { ok: false, message: "Please enter a coupon code." };
  if (!c) return { ok: false, message: "Invalid coupon code. Try BOOK10, READ20 or WELCOME50." };
  if (!c.active) return { ok: false, message: `${c.code} is currently inactive.` };
  if (saleTotal <= 0) return { ok: false, message: "Add some books to your cart before applying a coupon." };
  if (saleTotal < c.minOrder) return { ok: false, message: `${c.code} needs a minimum order of ₹${c.minOrder}. Add ₹${Math.ceil(c.minOrder - saleTotal)} more.` };
  if (c.oncePerCustomer && (usedCoupons.includes(c.code) || orderCount > 0)) return { ok: false, message: `${c.code} is valid for your first demo order only.` };
  return { ok: true, coupon: c };
}

export function computePricing(lines: Line[], coupon: Coupon | null, delivery: DeliveryMethod = "standard"): Pricing {
  const mrpTotal = lines.reduce((s, l) => s + l.book.price * l.qty, 0);
  const saleTotal = lines.reduce((s, l) => s + salePrice(l.book) * l.qty, 0);
  const savings = mrpTotal - saleTotal;
  let couponDiscount = 0;
  let couponNote: string | undefined;
  if (coupon && saleTotal > 0) {
    if (saleTotal < coupon.minOrder) {
      couponNote = `${coupon.code} not applied: minimum order ₹${coupon.minOrder}`;
    } else {
      couponDiscount = coupon.type === "percent" ? Math.round((saleTotal * coupon.value) / 100) : Math.min(coupon.value, saleTotal);
    }
  }
  const afterCoupon = saleTotal - couponDiscount;
  const shipping = lines.length === 0 ? 0 : delivery === "express" ? EXPRESS_FEE : afterCoupon >= FREE_SHIP_ABOVE ? 0 : STANDARD_FEE;
  return { mrpTotal, saleTotal, savings, couponDiscount, shipping, total: afterCoupon + shipping, couponNote };
}
