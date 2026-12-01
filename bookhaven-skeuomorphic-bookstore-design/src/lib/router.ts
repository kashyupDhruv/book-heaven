import { useEffect, useState } from "react";

export interface Route {
  path: string;
  query: URLSearchParams;
}

export function parseHash(): Route {
  const raw = window.location.hash.replace(/^#/, "") || "/";
  const [path, qs] = raw.split("?");
  return { path: path || "/", query: new URLSearchParams(qs || "") };
}

export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(parseHash);
  useEffect(() => {
    const on = () => setRoute(parseHash());
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return route;
}

export function navigate(to: string) {
  window.location.hash = to.startsWith("/") ? to : "/" + to;
}

export function shopUrl(p: { q?: string; cat?: string; collection?: string }) {
  const sp = new URLSearchParams();
  if (p.q) sp.set("q", p.q);
  if (p.cat) sp.set("cat", p.cat);
  if (p.collection) sp.set("collection", p.collection);
  const s = sp.toString();
  return "/shop" + (s ? "?" + s : "");
}

export const href = (to: string) => "#" + to;
