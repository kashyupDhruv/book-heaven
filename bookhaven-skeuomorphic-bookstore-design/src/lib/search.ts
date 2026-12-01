import type { Book } from "../types";
import { normIsbn } from "./format";

export function matchesQuery(b: Book, q: string) {
  const s = q.trim().toLowerCase();
  if (!s) return true;
  const isbnQ = normIsbn(s);
  const terms = s.split(/\s+/);
  const hay = `${b.title} ${b.author} ${b.category}`.toLowerCase();
  if (terms.every((t) => hay.includes(t))) return true;
  return isbnQ.length >= 4 && normIsbn(b.isbn).includes(isbnQ);
}

export const searchBooks = (books: Book[], q: string) => books.filter((b) => matchesQuery(b, q));
