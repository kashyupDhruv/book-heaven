import type { Book, Review } from "../types";
import { hashStr } from "../lib/format";

const NAMES = ["Aarav M.", "Priya S.", "Rohan K.", "Ananya R.", "Kabir D.", "Meera N.", "Ishaan P.", "Sneha T.", "Vikram J.", "Diya L."];
const TEXTS = [
  "Beautifully written and hard to put down. I finished it over a single weekend.",
  "Arrived in lovely condition. The content is thoughtful and has stayed with me for days.",
  "A genuine classic of its kind. I'd recommend it to anyone building a reading list.",
  "Clear, engaging and well paced. Exactly what I was hoping for.",
  "Worth every rupee. I keep going back to my favourite chapters.",
  "Great gift idea too, the cover looks gorgeous on the shelf.",
  "Insightful from start to finish. I've already lent it to two friends.",
  "Solid read. A few slow patches, but the payoff is absolutely worth it.",
];

/** Deterministic, clearly-labelled demo reviews (not stored; generated at runtime). */
export function seedReviews(book: Book): Review[] {
  const h = hashStr(book.id + book.title);
  return [0, 1, 2].map((i) => {
    const n = (h + i * 17) >>> 0;
    const delta = [0, -0.6, 0.3][i];
    const rating = Math.max(3, Math.min(5, Math.round(book.rating + delta)));
    const d = new Date(Date.UTC(2025, (n % 12), 1 + (n % 27)));
    return {
      id: `demo-${book.id}-${i}`,
      bookId: book.id,
      name: NAMES[n % NAMES.length],
      rating,
      text: TEXTS[(n >> 3) % TEXTS.length],
      date: d.toISOString(),
      demo: true,
    };
  });
}
