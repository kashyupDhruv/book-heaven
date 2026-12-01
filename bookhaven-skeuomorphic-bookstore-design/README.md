# 📚 BOOKHAVEN – *Your World of Stories.*

A premium, **frontend-only** online bookstore demo with a skeuomorphic + realistic 3D + soft-neumorphic UI.
Wooden shelves, hardcover books with visible page edges, paper receipts, embossed brass buttons and tactile interactions, combined with a complete, working e-commerce flow.

> **This is a demo.** There is **no backend, no database, no SQL, no authentication server and no payment gateway.**
> All state lives in the browser (`localStorage` / `sessionStorage`). Orders, payments and accounts are simulated and clearly labelled as such.

## Setup

```bash
npm install
npm run dev      # start the dev server
npm run build    # production build → dist/index.html (single file)
npm run preview  # preview the production build
```

Requires Node 18+. The app uses hash-based routing (`#/shop`, `#/book/bk-001`, …), so the built `dist/index.html` works from any static host or even `file://`.

## Tech stack

React 19 · Vite · TypeScript · Tailwind CSS v4 (+ custom CSS for skeuomorphic surfaces) · Framer Motion · Lucide icons.

## Features

| Area | What works |
| --- | --- |
| **Home** | Hero with 3D hardcover books, stacked books, floating books & library backdrop · category shelf · Bestsellers · Special Offers (+ coupon tickets) · New Arrivals · Trending · Editor's Picks · Recommended for you · Popular Authors |
| **Catalog** | 61 books across all 14 categories, each with ID, title, author, category, description, price, discount, rating, cover, stock, ISBN, publisher, pages, formats |
| **Covers** | Real covers from Open Library (by ISBN). If a cover is missing/offline, a generated typographic hardcover is shown instead, so no two books look alike |
| **Product cards** | 3D tilt that follows the pointer, spine/page-edge depth, cover zoom, wishlist heart animation, Quick View modal, Add to Cart |
| **Product page** | Draggable 3D book (front / back / spine / pages / zoom views + “Flip 360°”), formats, quantity, Add to Cart, Buy Now, wishlist, details table, Frequently Bought Together, related books |
| **Cart** | Drawer styled as a paper receipt · add/remove/±quantity · stock limits · free-shipping progress · coupons · auto totals · empty state · persisted |
| **Coupons** | `BOOK10` = 10%, `READ20` = 20%, `WELCOME50` = ₹50 off. Validates minimum order, inactive codes, repeat application, one coupon at a time, and first-order-only for WELCOME50 |
| **Wishlist** | Add/remove, move to cart, move all, count badge, persisted |
| **Checkout** | 6 steps: customer → address → delivery (standard/express) → payment (COD / UPI demo / Card demo) → review → place order. Validation, saved addresses, session-persisted draft |
| **Orders** | Unique demo order ID · confirmation · printable invoice (`Print`) · history saved to localStorage |
| **Tracking** | Visual timeline (Placed → Confirmed → Packed → Shipped → Out for Delivery → Delivered) with demo controls: advance, step back, auto-simulate, reset |
| **Search & filters** | Search by title / author / category / ISBN (with live suggestions) · filter by category, price, rating, discount, availability, collection · 5 sort modes · clear filters · no-results state |
| **Reviews** | Star input, name + text, saved locally, live average rating. Seeded reviews are labelled **DEMO-GENERATED** |
| **Account (demo)** | Edit profile, saved addresses, order history, wishlist, logout/reset session |
| **Admin (demo)** | Opt-in “Demo Admin Access” (no password). Dashboard stats from demo orders · add/edit/delete books · inline price/discount/stock edits · manage categories · manage coupons & category-wide discounts · update order status · generate sample orders |
| **Data** | Everything persists across refresh. Corrupted/missing storage falls back to defaults. **Reset demo data** is in the account menu, footer, account page and admin |
| **Responsive** | Desktop two-row wooden header · tablet adaptive grids · mobile menu, 2-column product grid, touch-friendly controls, responsive drawer & checkout |
| **Motion** | Page transitions, scroll reveals, floating books, 3D tilt/flip, cart bump, heart pop, modal springs, loading book-flip splash, receipt stamp |

## Storage keys

All keys are prefixed `bookhaven:v1:`.

* `localStorage`: `books`, `categories`, `cart`, `wishlist`, `appliedCoupon`, `coupons`, `usedCoupons`, `profile`, `reviews`, `orders`
* `sessionStorage`: `admin` (demo admin switch), `checkoutDraft`, `splashSeen`

## Project structure

```
src/
  App.tsx                 # shell, hash routes, page transitions
  types.ts                # shared types
  data/                   # seed catalog (books.ts), demo review generator
  lib/                    # storage, router, pricing, search, formatting, hooks
  store/StoreContext.tsx  # global state + actions + localStorage persistence
  components/             # Header, Footer, BookCover3D, BookCard, CartDrawer, QuickView, Hero, …
  pages/                  # Home, Shop, Book, Checkout, Orders/Tracking, Account, Admin, misc
  index.css               # theme tokens + skeuomorphic surfaces (wood, leather, paper, receipts, 3D book)
```

## Notes & honesty

* Payments are **simulated**. The UPI/Card options only run a fake approval; no card numbers or UPI IDs are collected.
* The demo admin and account have **no real authentication** and offer no security.
* Some ISBNs (notably Competitive Exams titles) are placeholders, so those books fall back to generated covers.
* Delivery dates and invoices are illustrative and not legal documents.
