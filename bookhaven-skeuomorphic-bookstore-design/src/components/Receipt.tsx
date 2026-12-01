import type { Pricing } from "../types";
import { money } from "../lib/format";

export function ReceiptRows({ pricing, coupon, deliveryLabel }: { pricing: Pricing; coupon?: string | null; deliveryLabel?: string }) {
  const row = (l: string, v: string, cls = "") => (
    <div className={"flex justify-between gap-3 py-0.5 " + cls}>
      <span>{l}</span>
      <span className="tabular-nums">{v}</span>
    </div>
  );
  return (
    <div className="text-[13px]">
      {row("MRP total", money(pricing.mrpTotal))}
      {pricing.savings > 0 && row("Book discounts", "− " + money(pricing.savings), "text-success")}
      {row("Subtotal", money(pricing.saleTotal))}
      {pricing.couponDiscount > 0 && row(`Coupon ${coupon ?? ""}`, "− " + money(pricing.couponDiscount), "text-success")}
      {pricing.couponNote && <div className="py-0.5 text-[11px] text-sale">{pricing.couponNote}</div>}
      {row(deliveryLabel ?? "Shipping", pricing.shipping === 0 ? "FREE" : money(pricing.shipping))}
      <div className="dash my-2" />
      <div className="flex items-baseline justify-between text-base font-bold">
        <span>TOTAL</span>
        <span className="tabular-nums">{money(pricing.total)}</span>
      </div>
      {pricing.savings + pricing.couponDiscount > 0 && (
        <p className="mt-1 text-center text-[11px] text-success">You saved {money(pricing.savings + pricing.couponDiscount)} on this order!</p>
      )}
      <p className="mt-1 text-center text-[10px] text-ink-soft">Prices include taxes.</p>
    </div>
  );
}

export function ReceiptHeader({ title = "BOOKHAVEN", sub = "DEMO RECEIPT" }: { title?: string; sub?: string }) {
  return (
    <div className="pt-4 text-center">
      <div className="font-display text-xl font-bold tracking-[0.3em]">{title}</div>
      <div className="text-[11px] italic text-ink-soft">Your World of Stories.</div>
      <div className="mt-1 text-[10px] tracking-widest text-ink-soft">{sub} · {new Date().toLocaleDateString("en-IN")}</div>
      <div className="dash mx-4 mt-3" />
    </div>
  );
}
