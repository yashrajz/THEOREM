"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";

const EASE = [0.16, 1, 0.3, 1] as const;

export function IntroLoader() {
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Respect reduced motion & show once per browser session
    const prefersReduced =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const seen = sessionStorage.getItem("theorem_intro_seen");
    if (seen) return;

    setVisible(true);
    sessionStorage.setItem("theorem_intro_seen", "1");

    // Lock scroll while intro overlay is active
    document.body.style.overflow = "hidden";

    const start = performance.now();
    const duration = 1150;
    let rafId = 0;

    const tick = (now: number) => {
      const pct = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - pct, 3);
      setProgress(Math.round(eased * 100));
      if (pct < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setTimeout(() => {
          setVisible(false);
          document.body.style.overflow = "";
        }, 280);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      document.body.style.overflow = "";
    };
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="theorem-intro-loader"
          initial={{ opacity: 1 }}
          exit={{ y: "-100%", opacity: 0.92 }}
          transition={{ duration: 0.65, ease: EASE }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#050505] text-white"
          aria-label="Loading THEOREM"
          role="status"
        >
          {/* Animated Logo Mark + Wordmark (echoes Reference Video 00:00–00:04) */}
          <div className="flex flex-col items-center gap-5">
            <motion.div
              initial={{ scale: 0.6, opacity: 0, rotate: -6 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              transition={{ duration: 0.55, ease: EASE }}
              className="flex items-center gap-3.5"
            >
              <svg
                width="36"
                height="36"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="text-white"
              >
                <motion.path
                  d="M3 5H17V9H11.5L7.5 19H3.2L7.2 9H3V5Z"
                  fill="currentColor"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.5, ease: EASE }}
                />
                <motion.path
                  d="M19 5H22V19H18V10.5L14.5 19H10.5L16.2 5H19Z"
                  fill="currentColor"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 0.92 }}
                  transition={{ duration: 0.5, delay: 0.12, ease: EASE }}
                />
              </svg>
              <motion.span
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.55, delay: 0.18, ease: EASE }}
                className="text-[28px] sm:text-[34px] font-semibold tracking-[-0.04em] leading-none"
              >
                THEOREM
              </motion.span>
            </motion.div>

            {/* Minimal precision progress bar */}
            <div className="mt-2 w-48 sm:w-56">
              <div className="h-[1.5px] w-full overflow-hidden rounded-full bg-white/15">
                <motion.div
                  className="h-full bg-white"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="mt-2.5 flex items-center justify-between font-mono text-[10.5px] uppercase tracking-[0.12em] text-neutral-500">
                <span>Initializing</span>
                <span className="tabular-nums text-neutral-300">{progress}%</span>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
