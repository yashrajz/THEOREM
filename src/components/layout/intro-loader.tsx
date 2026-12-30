"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";

const EASE = [0.16, 1, 0.3, 1] as const;

export function IntroLoader() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const prefersReduced =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    if (sessionStorage.getItem("theorem_intro_seen")) return;
    sessionStorage.setItem("theorem_intro_seen", "1");
    setVisible(true);

    // Ultra-snappy 620ms reveal so first paint feels instant
    const timer = window.setTimeout(() => {
      setVisible(false);
    }, 620);

    return () => window.clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="theorem-fast-intro"
          initial={{ opacity: 1 }}
          exit={{ y: "-100%", opacity: 0.96 }}
          transition={{ duration: 0.5, ease: EASE }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#050505] text-white pointer-events-none"
          aria-label="Loading THEOREM"
          role="status"
        >
          <motion.div
            initial={{ scale: 0.86, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.32, ease: EASE }}
            className="flex items-center gap-3"
          >
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" className="text-white">
              <path d="M3 5H17V9H11.5L7.5 19H3.2L7.2 9H3V5Z" fill="currentColor" />
              <path d="M19 5H22V19H18V10.5L14.5 19H10.5L16.2 5H19Z" fill="currentColor" fillOpacity="0.9" />
            </svg>
            <span className="text-[24px] font-semibold tracking-[-0.04em] leading-none">
              THEOREM
            </span>
          </motion.div>
          <div className="mt-4 h-[1.5px] w-36 overflow-hidden rounded-full bg-white/15">
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.52, ease: EASE }}
              style={{ transformOrigin: "0% 50%" }}
              className="h-full w-full bg-white"
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
