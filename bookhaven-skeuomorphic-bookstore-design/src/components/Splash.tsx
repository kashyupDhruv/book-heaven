import { motion } from "framer-motion";
import { Logo } from "./Logo";

export function BookLoader({ size = 64 }: { size?: number }) {
  return (
    <div className="relative" style={{ width: size * 1.6, height: size, perspective: 500 }} aria-hidden="true">
      <div className="absolute inset-0 rounded-md" style={{ background: "linear-gradient(180deg,#6b4630,#3B2417)", boxShadow: "0 8px 16px rgba(0,0,0,.5)" }} />
      <div className="absolute inset-[3px] flex">
        <div className="w-1/2 rounded-l bg-paper" />
        <div className="w-1/2 rounded-r bg-paper" />
      </div>
      {[0, 0.3, 0.6].map((d) => (
        <div key={d} className="loader-page" style={{ animationDelay: d + "s", top: 3, height: "calc(100% - 6px)" }} />
      ))}
    </div>
  );
}

export function Splash() {
  return (
    <motion.div
      className="leather fixed inset-0 z-[200] flex flex-col items-center justify-center gap-8"
      initial={{ opacity: 1 }} exit={{ opacity: 0, scale: 1.04 }} transition={{ duration: 0.6 }}
    >
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}><Logo /></motion.div>
      <BookLoader />
      <p className="font-display text-sm italic tracking-widest text-[#cdb98a]">Opening the doors…</p>
    </motion.div>
  );
}
