import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, CheckCircle2, Info } from "lucide-react";
import { useStore } from "../store/StoreContext";

export function Toasts() {
  const { toasts } = useStore();
  return (
    <div className="pointer-events-none fixed bottom-4 left-1/2 z-[100] flex w-[min(92vw,420px)] -translate-x-1/2 flex-col gap-2 sm:left-auto sm:right-5 sm:translate-x-0" aria-live="polite">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, y: 30, scale: 0.9, rotateX: -30 }}
            animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
            exit={{ opacity: 0, x: 60 }}
            className="leather pointer-events-auto flex items-start gap-3 rounded-xl border border-gold/40 px-4 py-3 text-sm text-[#f6e8c4] shadow-[0_12px_28px_rgba(30,15,5,.5)]"
          >
            {t.kind === "success" ? <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-[#8fd1a3]" /> : t.kind === "error" ? <AlertCircle size={18} className="mt-0.5 shrink-0 text-[#f0907f]" /> : <Info size={18} className="mt-0.5 shrink-0 text-gold" />}
            <span>{t.msg}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
