import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { StoreProvider } from "./store/StoreContext";
import { useRoute } from "./lib/router";
import { Header } from "./components/Header";
import { Footer } from "./components/Footer";
import { CartDrawer } from "./components/CartDrawer";
import { QuickView } from "./components/QuickView";
import { Toasts } from "./components/Toasts";
import { Splash } from "./components/Splash";
import { EmptyState } from "./components/Section";
import HomePage from "./pages/HomePage";
import ShopPage from "./pages/ShopPage";
import BookPage from "./pages/BookPage";
import CheckoutPage from "./pages/CheckoutPage";
import AccountPage from "./pages/AccountPage";
import AdminPage from "./pages/AdminPage";
import { CategoriesPage, WishlistPage, OffersPage, AboutPage } from "./pages/SimplePages";
import { OrderPage, TrackPage } from "./pages/OrderPages";
import { SESSION_KEYS, sessionLoad, sessionSave } from "./lib/storage";

function Shell() {
  const route = useRoute();
  const { path, query } = route;

  useEffect(() => { window.scrollTo({ top: 0 }); }, [path]);

  let page;
  if (path === "/") page = <HomePage />;
  else if (path === "/shop") page = <ShopPage route={route} />;
  else if (path === "/categories") page = <CategoriesPage />;
  else if (path.startsWith("/book/")) page = <BookPage id={decodeURIComponent(path.slice(6))} />;
  else if (path === "/wishlist") page = <WishlistPage />;
  else if (path === "/offers") page = <OffersPage />;
  else if (path === "/about") page = <AboutPage />;
  else if (path === "/checkout") page = <CheckoutPage />;
  else if (path.startsWith("/order/")) page = <OrderPage id={decodeURIComponent(path.slice(7))} />;
  else if (path === "/track") page = <TrackPage id={query.get("id") ?? ""} />;
  else if (path === "/account") page = <AccountPage route={route} />;
  else if (path === "/admin") page = <AdminPage />;
  else page = <div className="px-5 py-20"><EmptyState icon="🧭" title="Page not found" text="This page seems to have wandered off the shelf."><a href="#/" className="btn btn-gold">Go home</a></EmptyState></div>;

  return (
    <>
      <a href="#main" onClick={(e) => { e.preventDefault(); document.getElementById("main")?.focus(); }} className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[300] focus:rounded focus:bg-gold focus:px-3 focus:py-2">Skip to content</a>
      <Header route={route} />
      <AnimatePresence mode="wait" initial={false}>
        <motion.main
          id="main" tabIndex={-1}
          key={path}
          className="min-h-[70vh] outline-none"
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.25 }}
        >
          {page}
        </motion.main>
      </AnimatePresence>
      <Footer />
      <CartDrawer />
      <QuickView />
      <Toasts />
    </>
  );
}

export default function App() {
  const [splash, setSplash] = useState(() => !sessionLoad<boolean>(SESSION_KEYS.splash, false));
  useEffect(() => {
    if (!splash) return;
    const t = window.setTimeout(() => { setSplash(false); sessionSave(SESSION_KEYS.splash, true); }, 1500);
    return () => window.clearTimeout(t);
  }, [splash]);
  return (
    <StoreProvider>
      <AnimatePresence>{splash && <Splash key="splash" />}</AnimatePresence>
      <Shell />
    </StoreProvider>
  );
}
