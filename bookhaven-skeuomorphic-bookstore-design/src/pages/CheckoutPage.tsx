import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Banknote, Check, CreditCard, Smartphone, Truck, Zap, Pencil } from "lucide-react";
import { EmptyState, PageBanner } from "../components/Section";
import { FlatCover } from "../components/BookCover3D";
import { ReceiptHeader, ReceiptRows } from "../components/Receipt";
import { BookLoader } from "../components/Splash";
import { useStore } from "../store/StoreContext";
import { SESSION_KEYS, sessionLoad, sessionSave } from "../lib/storage";
import { navigate } from "../lib/router";
import { money, salePrice, uid } from "../lib/format";
import type { DeliveryMethod, PaymentMethod } from "../types";

interface Draft {
  step: number;
  customer: { name: string; email: string; phone: string };
  address: { house: string; street: string; city: string; state: string; pin: string };
  delivery: DeliveryMethod;
  payment: PaymentMethod;
  paySim: "idle" | "success";
  agree: boolean;
  saveAddr: boolean;
}

const STEPS = ["Customer", "Address", "Delivery", "Payment", "Review", "Place order"];
const STATES = ["Andhra Pradesh", "Assam", "Bihar", "Chandigarh", "Chhattisgarh", "Delhi", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jammu & Kashmir", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Odisha", "Punjab", "Rajasthan", "Tamil Nadu", "Telangana", "Uttar Pradesh", "Uttarakhand", "West Bengal"];

type Errs = Record<string, string>;

function Field({ label, error, children, id }: { label: string; error?: string; children: React.ReactNode; id: string }) {
  return (
    <div>
      <label className="label" htmlFor={id}>{label}</label>
      {children}
      {error && <p className="mt-1 text-xs font-semibold text-sale" role="alert">{error}</p>}
    </div>
  );
}

export default function CheckoutPage() {
  const { lines, pricing, appliedCode, profile, placeOrder, saveAddress, toast } = useStore();
  const [draft, setDraft] = useState<Draft>(() => {
    const saved = sessionLoad<Partial<Draft>>(SESSION_KEYS.checkout, {});
    const a = profile.addresses[0];
    return {
      step: 0,
      customer: { name: profile.name, email: profile.email, phone: profile.phone },
      address: { house: a?.house ?? "", street: a?.street ?? "", city: a?.city ?? "", state: a?.state ?? "", pin: a?.pin ?? "" },
      delivery: "standard", payment: "cod", paySim: "idle", agree: false, saveAddr: false,
      ...saved,
    } as Draft;
  });
  const [errs, setErrs] = useState<Errs>({});
  const [paying, setPaying] = useState(false);
  const [placing, setPlacing] = useState(false);

  useEffect(() => { sessionSave(SESSION_KEYS.checkout, draft); }, [draft]);
  useEffect(() => { window.scrollTo({ top: 0, behavior: "smooth" }); }, [draft.step]);

  const p = pricing(draft.delivery);
  const upd = <K extends keyof Draft>(k: K, v: Draft[K]) => setDraft((d) => ({ ...d, [k]: v }));
  const setC = (k: keyof Draft["customer"], v: string) => setDraft((d) => ({ ...d, customer: { ...d.customer, [k]: v } }));
  const setA = (k: keyof Draft["address"], v: string) => setDraft((d) => ({ ...d, address: { ...d.address, [k]: v } }));

  if (placing) {
    return <div className="flex min-h-[60vh] flex-col items-center justify-center gap-6"><BookLoader size={72} /><p className="font-display text-lg italic text-ink-soft">Placing your demo order…</p></div>;
  }
  if (lines.length === 0) {
    return <div className="px-5 py-20"><EmptyState icon="🛒" title="Nothing to check out" text="Your cart is empty. Add some books first, then come back to checkout."><a href="#/shop" className="btn btn-gold">Browse books</a></EmptyState></div>;
  }

  const validate = (step: number): Errs => {
    const e: Errs = {};
    if (step === 0) {
      if (draft.customer.name.trim().length < 2) e.name = "Please enter your full name";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(draft.customer.email.trim())) e.email = "Enter a valid email address";
      if (!/^\d{10}$/.test(draft.customer.phone.replace(/[\s-]/g, ""))) e.phone = "Enter a 10-digit phone number";
    }
    if (step === 1) {
      const a = draft.address;
      if (!a.house.trim()) e.house = "House / flat number is required";
      if (!a.street.trim()) e.street = "Street is required";
      if (!a.city.trim()) e.city = "City is required";
      if (!a.state.trim()) e.state = "Select a state";
      if (!/^\d{6}$/.test(a.pin.trim())) e.pin = "PIN code must be 6 digits";
    }
    if (step === 3 && draft.payment !== "cod" && draft.paySim !== "success") e.pay = "Please complete the simulated payment first";
    if (step === 5 && !draft.agree) e.agree = "Please confirm that you understand this is a demo";
    return e;
  };

  const next = () => {
    const e = validate(draft.step);
    setErrs(e);
    if (Object.keys(e).length) return;
    if (draft.step === 1 && draft.saveAddr) {
      saveAddress({ id: uid("addr-"), label: "Checkout address", ...draft.address });
      upd("saveAddr", false);
    }
    setDraft((d) => ({ ...d, step: Math.min(5, d.step + 1) }));
  };
  const back = () => { setErrs({}); setDraft((d) => ({ ...d, step: Math.max(0, d.step - 1) })); };
  const jump = (s: number) => { if (s < draft.step) { setErrs({}); upd("step", s); } };

  const simulate = () => {
    setPaying(true);
    window.setTimeout(() => { setPaying(false); upd("paySim", "success"); toast("Simulated payment approved (demo only)", "success"); }, 1600);
  };

  const place = () => {
    // revalidate everything
    for (const s of [0, 1, 3, 5]) {
      const e = validate(s);
      if (Object.keys(e).length) { setErrs(e); upd("step", s); return; }
    }
    setPlacing(true);
    window.setTimeout(() => {
      const order = placeOrder({
        customer: { ...draft.customer, name: draft.customer.name.trim(), email: draft.customer.email.trim() },
        address: draft.address, delivery: draft.delivery, payment: draft.payment,
        paymentStatus: draft.payment === "cod" ? "Pay on delivery (demo)" : draft.payment === "upi" ? "Simulated UPI payment approved" : "Simulated card payment approved",
      });
      navigate(`/order/${order.id}`);
    }, 1500);
  };

  const eta = (days: number) => new Date(Date.now() + days * 86400000).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
  const stdFree = p.saleTotal - p.couponDiscount >= 499;

  const Option = ({ active, onClick, icon: Icon, title, desc, right }: { active: boolean; onClick: () => void; icon: typeof Truck; title: string; desc: string; right?: string }) => (
    <button type="button" onClick={onClick} aria-pressed={active} className={"flex w-full items-center gap-4 rounded-2xl p-4 text-left transition " + (active ? "neu-in ring-2 ring-gold" : "neu-sm hover:-translate-y-0.5")}>
      <span className={"flex h-12 w-12 shrink-0 items-center justify-center rounded-full " + (active ? "bg-walnut text-gold" : "bg-parchment-2 text-wood")}><Icon size={22} /></span>
      <span className="flex-1"><span className="block font-bold">{title}</span><span className="block text-sm text-ink-soft">{desc}</span></span>
      {right && <span className="font-bold text-walnut">{right}</span>}
      <span className={"flex h-6 w-6 items-center justify-center rounded-full border-2 " + (active ? "border-gold bg-gold text-walnut" : "border-ink-soft/40")}>{active && <Check size={14} />}</span>
    </button>
  );

  return (
    <div>
      <PageBanner eyebrow="Demo checkout" title="Checkout" subtitle="No real payments or orders. Everything stays in your browser." />
      <div className="mx-auto max-w-[1200px] px-5 py-8">
        {/* stepper */}
        <ol className="mb-8 flex items-center justify-between gap-1 overflow-x-auto pb-2 no-scrollbar" aria-label="Checkout progress">
          {STEPS.map((s, i) => {
            const done = i < draft.step, cur = i === draft.step;
            return (
              <li key={s} className="flex flex-1 items-center">
                <button onClick={() => jump(i)} disabled={!done} className="flex flex-col items-center gap-1.5" aria-current={cur ? "step" : undefined}>
                  <span className={"flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold transition " + (done ? "text-walnut" : cur ? "text-[#f6e2a8]" : "text-ink-soft")}
                    style={{ background: done ? "linear-gradient(180deg,#f3dc9a,#C49A45)" : cur ? "linear-gradient(180deg,#5a3822,#3B2417)" : "#EBDEC4", boxShadow: done || cur ? "0 3px 6px rgba(0,0,0,.35), inset 0 1px 0 rgba(255,255,255,.4)" : "inset 2px 2px 5px rgba(150,118,76,.4), inset -2px -2px 5px rgba(255,252,240,.9)" }}>
                    {done ? <Check size={18} /> : i + 1}
                  </span>
                  <span className={"whitespace-nowrap text-[10px] font-semibold sm:text-xs " + (cur ? "text-walnut" : "text-ink-soft")}>{s}</span>
                </button>
                {i < STEPS.length - 1 && <span className={"mx-1 mb-5 h-0.5 min-w-3 flex-1 rounded " + (done ? "bg-gold" : "bg-ink-soft/25")} />}
              </li>
            );
          })}
        </ol>

        <div className="grid items-start gap-8 lg:grid-cols-[1fr_380px]">
          <div className="paper rounded-3xl p-5 sm:p-8">
            <AnimatePresence mode="wait">
              <motion.div key={draft.step} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.25 }}>
                {draft.step === 0 && (
                  <div>
                    <h2 className="font-display text-2xl font-bold">Step 1 · Customer information</h2>
                    <p className="mb-5 text-sm text-ink-soft">Prefilled from your demo profile. Edit as you like.</p>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="sm:col-span-2"><Field id="c-name" label="Full name" error={errs.name}><input id="c-name" className={"input " + (errs.name ? "input-error" : "")} autoComplete="name" value={draft.customer.name} onChange={(e) => setC("name", e.target.value)} /></Field></div>
                      <Field id="c-email" label="Email" error={errs.email}><input id="c-email" type="email" className={"input " + (errs.email ? "input-error" : "")} autoComplete="email" value={draft.customer.email} onChange={(e) => setC("email", e.target.value)} /></Field>
                      <Field id="c-phone" label="Phone number" error={errs.phone}><input id="c-phone" inputMode="tel" maxLength={14} className={"input " + (errs.phone ? "input-error" : "")} autoComplete="tel" value={draft.customer.phone} onChange={(e) => setC("phone", e.target.value)} /></Field>
                    </div>
                  </div>
                )}

                {draft.step === 1 && (
                  <div>
                    <h2 className="font-display text-2xl font-bold">Step 2 · Delivery address</h2>
                    {profile.addresses.length > 0 && (
                      <div className="mb-5 mt-3">
                        <p className="label">Use a saved address</p>
                        <div className="flex flex-wrap gap-2">
                          {profile.addresses.map((a) => <button key={a.id} className="chip" onClick={() => setDraft((d) => ({ ...d, address: { house: a.house, street: a.street, city: a.city, state: a.state, pin: a.pin } }))}>{a.label} · {a.city}</button>)}
                        </div>
                      </div>
                    )}
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field id="a-house" label="House / flat number" error={errs.house}><input id="a-house" className={"input " + (errs.house ? "input-error" : "")} autoComplete="address-line1" value={draft.address.house} onChange={(e) => setA("house", e.target.value)} /></Field>
                      <Field id="a-street" label="Street" error={errs.street}><input id="a-street" className={"input " + (errs.street ? "input-error" : "")} autoComplete="address-line2" value={draft.address.street} onChange={(e) => setA("street", e.target.value)} /></Field>
                      <Field id="a-city" label="City" error={errs.city}><input id="a-city" className={"input " + (errs.city ? "input-error" : "")} autoComplete="address-level2" value={draft.address.city} onChange={(e) => setA("city", e.target.value)} /></Field>
                      <Field id="a-state" label="State" error={errs.state}>
                        <select id="a-state" className={"input " + (errs.state ? "input-error" : "")} value={draft.address.state} onChange={(e) => setA("state", e.target.value)}>
                          <option value="">Select state…</option>{STATES.map((s) => <option key={s}>{s}</option>)}
                        </select>
                      </Field>
                      <Field id="a-pin" label="PIN code" error={errs.pin}><input id="a-pin" inputMode="numeric" maxLength={6} className={"input " + (errs.pin ? "input-error" : "")} autoComplete="postal-code" value={draft.address.pin} onChange={(e) => setA("pin", e.target.value.replace(/\D/g, ""))} /></Field>
                    </div>
                    <label className="mt-5 flex cursor-pointer items-center gap-2 text-sm"><input type="checkbox" className="h-4 w-4 accent-[#6B4226]" checked={draft.saveAddr} onChange={(e) => upd("saveAddr", e.target.checked)} /> Save this address to my demo profile</label>
                  </div>
                )}

                {draft.step === 2 && (
                  <div>
                    <h2 className="font-display text-2xl font-bold">Step 3 · Delivery method</h2>
                    <div className="mt-5 space-y-3">
                      <Option active={draft.delivery === "standard"} onClick={() => upd("delivery", "standard")} icon={Truck} title="Standard delivery" desc={`Arrives by ${eta(6)} · 5–7 business days`} right={stdFree ? "FREE" : "₹49"} />
                      <Option active={draft.delivery === "express"} onClick={() => upd("delivery", "express")} icon={Zap} title="Express delivery" desc={`Arrives by ${eta(2)} · 1–2 business days`} right="₹99" />
                    </div>
                    <p className="mt-3 text-xs text-ink-soft">Delivery dates are illustrative estimates for this demo.</p>
                  </div>
                )}

                {draft.step === 3 && (
                  <div>
                    <h2 className="font-display text-2xl font-bold">Step 4 · Payment method</h2>
                    <p className="mt-1 rounded-xl border border-gold/50 bg-gold/10 px-3 py-2 text-sm"><b>Simulation only.</b> No real payment gateway is connected. Please do not enter any real card, UPI or bank details.</p>
                    <div className="mt-5 space-y-3">
                      <Option active={draft.payment === "cod"} onClick={() => setDraft((d) => ({ ...d, payment: "cod", paySim: "idle" }))} icon={Banknote} title="Cash on Delivery" desc="Pay when your books arrive (demo)" />
                      <Option active={draft.payment === "upi"} onClick={() => setDraft((d) => ({ ...d, payment: "upi", paySim: "idle" }))} icon={Smartphone} title="UPI (demo)" desc="Simulated UPI approval, no UPI ID needed" />
                      <Option active={draft.payment === "card"} onClick={() => setDraft((d) => ({ ...d, payment: "card", paySim: "idle" }))} icon={CreditCard} title="Card (demo)" desc="Simulated card authorization, no card number needed" />
                    </div>
                    {draft.payment !== "cod" && (
                      <div className="neu-in mt-5 flex flex-wrap items-center justify-between gap-4 p-5">
                        <div>
                          <p className="font-bold">{draft.payment === "upi" ? "Demo UPI payment" : "Demo card payment"} · {money(p.total)}</p>
                          <p className="text-xs text-ink-soft">{draft.paySim === "success" ? "✔ Simulated payment approved. Nothing was charged." : "Click to run a simulated approval. Nothing will be charged."}</p>
                        </div>
                        <button className="btn btn-walnut btn-sm" onClick={simulate} disabled={paying || draft.paySim === "success"}>
                          {paying ? <><span className="spinner !h-4 !w-4 !border-2" /> Processing…</> : draft.paySim === "success" ? <><Check size={15} /> Approved</> : "Simulate payment"}
                        </button>
                      </div>
                    )}
                    {errs.pay && <p className="mt-2 text-sm font-semibold text-sale" role="alert">{errs.pay}</p>}
                  </div>
                )}

                {draft.step === 4 && (
                  <div>
                    <h2 className="font-display text-2xl font-bold">Step 5 · Review your order</h2>
                    <div className="mt-5 grid gap-4 sm:grid-cols-2">
                      {[
                        { t: "Customer", s: 0, l: [draft.customer.name, draft.customer.email, draft.customer.phone] },
                        { t: "Delivery address", s: 1, l: [`${draft.address.house}, ${draft.address.street}`, `${draft.address.city}, ${draft.address.state}`, `PIN ${draft.address.pin}`] },
                        { t: "Delivery", s: 2, l: [draft.delivery === "express" ? "Express delivery (1–2 days)" : "Standard delivery (5–7 days)", `Shipping: ${p.shipping === 0 ? "FREE" : money(p.shipping)}`] },
                        { t: "Payment", s: 3, l: [draft.payment === "cod" ? "Cash on Delivery" : draft.payment === "upi" ? "UPI (simulated, approved)" : "Card (simulated, approved)", "Demo only. No real charge"] },
                      ].map((b) => (
                        <div key={b.t} className="neu-sm p-4 text-sm">
                          <div className="mb-1 flex items-center justify-between"><b className="font-display text-base">{b.t}</b><button className="flex items-center gap-1 text-xs font-semibold text-wood underline" onClick={() => upd("step", b.s)}><Pencil size={11} /> Edit</button></div>
                          {b.l.map((x, i) => <p key={i} className="text-ink-soft">{x}</p>)}
                        </div>
                      ))}
                    </div>
                    <ul className="mt-5 divide-y divide-walnut/10">
                      {lines.map((l) => (
                        <li key={l.book.id} className="flex items-center gap-3 py-3"><FlatCover book={l.book} width={44} /><div className="min-w-0 flex-1"><p className="font-display truncate font-semibold">{l.book.title}</p><p className="text-xs text-ink-soft">{l.format} · Qty {l.qty}</p></div><b>{money(salePrice(l.book) * l.qty)}</b></li>
                      ))}
                    </ul>
                  </div>
                )}

                {draft.step === 5 && (
                  <div className="text-center">
                    <h2 className="font-display text-2xl font-bold">Step 6 · Place your demo order</h2>
                    <p className="mx-auto mt-2 max-w-md text-ink-soft">You're about to place a <b>simulated</b> order of <b>{money(p.total)}</b>. We'll generate a demo order ID, save it to this browser and show a printable invoice.</p>
                    <label className="mx-auto mt-6 flex max-w-md cursor-pointer items-start gap-3 rounded-2xl neu-sm p-4 text-left text-sm">
                      <input type="checkbox" className="mt-0.5 h-4 w-4 accent-[#6B4226]" checked={draft.agree} onChange={(e) => upd("agree", e.target.checked)} />
                      I understand this is a frontend-only demo. No real order will be placed, shipped or charged.
                    </label>
                    {errs.agree && <p className="mt-2 text-sm font-semibold text-sale" role="alert">{errs.agree}</p>}
                    <button className="btn btn-gold mt-6 !px-10 !py-4 text-lg" onClick={place}>Place Demo Order · {money(p.total)}</button>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            <div className="mt-8 flex items-center justify-between border-t border-walnut/10 pt-5">
              <button className="btn btn-paper btn-sm" onClick={draft.step === 0 ? () => navigate("/shop") : back}><ArrowLeft size={15} /> {draft.step === 0 ? "Continue shopping" : "Back"}</button>
              {draft.step < 5 && <button className="btn btn-gold" onClick={next}>Continue <ArrowRight size={16} /></button>}
            </div>
          </div>

          <aside className="lg:sticky lg:top-24">
            <div className="receipt-wrap"><div className="receipt receipt-top-zig">
              <ReceiptHeader sub="ORDER SUMMARY" />
              <div className="receipt-zig px-5 pb-6">
                <ul className="my-3 space-y-1.5 text-[12px]">
                  {lines.map((l) => <li key={l.book.id} className="flex justify-between gap-3"><span className="truncate">{l.qty} × {l.book.title}</span><span className="tabular-nums">{money(salePrice(l.book) * l.qty)}</span></li>)}
                </ul>
                <div className="dash my-2" />
                <ReceiptRows pricing={p} coupon={appliedCode} deliveryLabel={draft.delivery === "express" ? "Express delivery" : "Standard delivery"} />
                <div className="barcode mx-auto mt-4 w-4/5 opacity-70" />
                <p className="mt-1 text-center text-[10px] tracking-[0.25em] text-ink-soft">DEMO · NO REAL CHARGE</p>
              </div>
            </div></div>
          </aside>
        </div>
      </div>
    </div>
  );
}
